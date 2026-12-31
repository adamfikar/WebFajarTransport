'use client'

import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { SeatNode } from '@/lib/seatLayouts'

interface BusCabin360PhotoViewportProps {
  imageUrl: string
  seat: SeatNode
  totalRows: number
  hasDistinctZones: boolean
  lightingMode: 'day' | 'night'
  prefersReducedMotion: boolean
  resetSignal: number
  gyroOffset?: { yaw: number; pitch: number } | null
  onAzimuthChange?: (deg: number) => void
  onModeDetected?: (isFull360: boolean) => void
  onDiveStateChange?: (diving: boolean) => void
}

/**
 * Photorealistic 3D Photo Box / 360° Panorama Engine (Three.js).
 * - Automatically detects true 2:1 Equirectangular 360° panoramas (from AI 360° generators or Insta360)
 *   and projects them onto an inverted full 360° 3D sphere for complete look-around immersion.
 * - For standard 16:9 wide cabin photos (like default fallback), projects onto a smooth curved
 *   3D panoramic cylinder dome with mathematically safe yaw/pitch clamping (zero edge gaps or seams!).
 * - Plays an Emirates / Street-View style optical FOV zoom-dive & yaw-pan transition on every seat click.
 */
export function BusCabin360PhotoViewport({
  imageUrl,
  seat,
  totalRows,
  hasDistinctZones,
  lightingMode,
  prefersReducedMotion,
  resetSignal,
  gyroOffset,
  onAzimuthChange,
  onModeDetected,
  onDiveStateChange,
}: BusCabin360PhotoViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({
    isFull360: false,
    maxYaw: 0.34,
    maxPitch: 0.14,
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
    hoverYaw: 0,
    hoverPitch: 0,
    posX: 0,
    posZ: 0,
    targetPosX: 0,
    targetPosZ: 0,
    fov: 62,
    targetFov: 62,
    // Optical dive animation when clicking seats
    diving: false,
    diveStart: 0,
    diveDuration: 540,
    baseFov: 62,
  })

  const sceneRefs = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    mesh?: THREE.Mesh
    material?: THREE.MeshBasicMaterial
    currentUrl?: string
  }>({})

  const dragRef = useRef({ active: false, x: 0, y: 0, yaw: 0, pitch: 0 })
  const gyroRef = useRef<{ yaw: number; pitch: number } | null>(null)
  const onAzimuthRef = useRef(onAzimuthChange)
  const onDetectedRef = useRef(onModeDetected)
  const onDiveRef = useRef(onDiveStateChange)
  const lastDegRef = useRef(0)

  gyroRef.current = gyroOffset || null
  onAzimuthRef.current = onAzimuthChange
  onDetectedRef.current = onModeDetected
  onDiveRef.current = onDiveStateChange

  // Compute natural seat-accurate camera vantage & angle inside the 3D photo sphere
  const computeSeatTargetAngles = (
    s: SeatNode,
    isFull360: boolean,
    rowsTotal: number,
    distinctZones: boolean
  ) => {
    // Lateral offset (-1 far left window .. 0 center aisle .. +1 far right window)
    const lateral = Math.max(-1, Math.min(1, (s.xPct - 50) / 38))
    // Normalized row depth along the bus (0 = frontmost row, 1 = rear bench)
    const depth = Math.max(0, Math.min(1, Math.max(s.row - 1, 0) / Math.max(rowsTotal - 1, 1)))

    if (isFull360) {
      // Shift camera position laterally inside the R=50 sphere so window seats sit beside their window
      // and 3-seat right bank seats (C/D/E) sit progressively across the right bank!
      const posX = lateral * 8.5

      // Progressive depth shift along -Z (forward) to +Z (rear) so every row feels distinct
      // When a bus shares one unified 2-3 panorama across zones, give a wider smooth Z travel
      let posZ = 0
      let baseFov = 70
      if (distinctZones) {
        // Subtle per-row progression within each zone's dedicated panorama
        const zoneMid = s.zone === 'front' ? 0.18 : s.zone === 'middle' ? 0.54 : 0.86
        const localDelta = Math.max(-0.22, Math.min(0.22, depth - zoneMid))
        posZ = localDelta * 22
        baseFov = Math.round(64 + depth * 12)
      } else {
        // Full smooth forward-to-rear vantage glide inside the unified true 2-3 sphere
        posZ = (depth - 0.48) * 19
        baseFov = Math.round(56 + depth * 22)
      }

      // Natural slight inward/window sightline (left window glances slightly right-forward, right glances slightly left-forward)
      const yaw = -lateral * 0.14
      const pitch = -0.045 - depth * 0.015
      return { yaw, pitch, baseFov, posX, posZ }
    }
    // In curved 16:9 panoramic cylinder: subtle framed window/aisle pan + depth zoom
    const yaw = -lateral * 0.19
    const pitch = s.zone === 'front' ? 0.02 : s.zone === 'rear' ? -0.03 : 0
    const baseFov = Math.round(46 + depth * 12)
    return { yaw, pitch, baseFov, posX: 0, posZ: 0 }
  }

  // Initialize WebGL Renderer & Render Loop once
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      return
    }

    setWebglFailed(false)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.02
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#071A4B')

    const camera = new THREE.PerspectiveCamera(
      56,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      200
    )
    camera.position.set(0, 0, 0)

    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#FFFFFF'),
      side: THREE.BackSide,
    })

    sceneRefs.current = { scene, camera, material }

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return
      const w = Math.max(container.clientWidth, 1)
      const h = Math.max(container.clientHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    let isVisible = true
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    intersectionObserver.observe(container)

    let rafId = 0
    const euler = new THREE.Euler(0, 0, 0, 'YXZ')

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      if (!isVisible || document.hidden) return

      const st = stateRef.current
      const g = gyroRef.current

      // Optical Street-View / Emirates FOV Dive pulse during seat switch
      if (st.diving) {
        const rawT = Math.min(1, (now - st.diveStart) / st.diveDuration)
        // Dip FOV inward ~10° around t=0.35 then smoothly bloom out to target baseFov
        const dip = Math.sin(rawT * Math.PI) * 9.5
        st.targetFov = st.baseFov - dip
        if (rawT >= 1) {
          st.diving = false
          st.targetFov = st.baseFov
          onDiveRef.current?.(false)
        }
      }

      const rawYaw = st.targetYaw + st.hoverYaw + (g ? g.yaw : 0)
      const rawPitch = st.targetPitch + st.hoverPitch + (g ? g.pitch : 0)

      const clampedYaw = st.isFull360
        ? rawYaw
        : Math.max(-st.maxYaw, Math.min(st.maxYaw, rawYaw))
      const clampedPitch = Math.max(-st.maxPitch, Math.min(st.maxPitch, rawPitch))

      st.yaw += (clampedYaw - st.yaw) * 0.14
      st.pitch += (clampedPitch - st.pitch) * 0.14
      st.posX += (st.targetPosX - st.posX) * 0.12
      st.posZ += (st.targetPosZ - st.posZ) * 0.12
      st.fov += (st.targetFov - st.fov) * 0.16

      camera.position.set(st.posX, 0, st.posZ)

      if (Math.abs(camera.fov - st.fov) > 0.04) {
        camera.fov = st.fov
        camera.updateProjectionMatrix()
      }

      euler.set(st.pitch, st.yaw, 0, 'YXZ')
      camera.quaternion.setFromEuler(euler)

      const deg = Math.round((-st.yaw * 180) / Math.PI)
      if (Math.abs(deg - lastDegRef.current) >= 2) {
        lastDegRef.current = deg
        onAzimuthRef.current?.(deg)
      }

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      if (sceneRefs.current.mesh) {
        sceneRefs.current.mesh.geometry.dispose()
      }
      if (material.map) material.map.dispose()
      material.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  // Load texture & auto-build either Full 360° Sphere (2:1 equirectangular) or Curved 3D Cylinder Dome (16:9)
  useEffect(() => {
    const refs = sceneRefs.current
    if (!refs.scene || !refs.material) return

    let cancelled = false
    const loader = new THREE.TextureLoader()

    loader.load(
      imageUrl,
      (tex) => {
        if (cancelled || !refs.scene || !refs.material) {
          tex.dispose()
          return
        }

        tex.colorSpace = THREE.SRGBColorSpace
        tex.minFilter = THREE.LinearFilter
        tex.magFilter = THREE.LinearFilter
        tex.generateMipmaps = false

        const img = tex.image as HTMLImageElement | undefined
        const aspect = img && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1.77
        const isFull360 = aspect >= 1.9

        // Clean up previous geometry & map
        if (refs.mesh) {
          refs.scene.remove(refs.mesh)
          refs.mesh.geometry.dispose()
        }
        if (refs.material.map) {
          refs.material.map.dispose()
        }

        refs.material.map = tex
        // SphereGeometry.scale(-1,1,1) flips winding so FrontSide faces inward; un-scaled Cylinder uses BackSide!
        refs.material.side = isFull360 ? THREE.FrontSide : THREE.BackSide
        refs.material.needsUpdate = true

        let geometry: THREE.BufferGeometry
        if (isFull360) {
          // TRUE 360° PHOTO BOX (Inverted Equirectangular Sphere)
          geometry = new THREE.SphereGeometry(50, 64, 40)
          geometry.scale(-1, 1, 1) // Inside-out so texture reads naturally left-to-right!
        } else {
          // CURVED ARCHITECTURAL 3D PANORAMIC DOME for standard 16:9 wide photos (zero seam, zero edge bleed!)
          const thetaLength = 2.05 // ~118° horizontal curved screen arc
          const radius = 14
          const arcWidth = radius * thetaLength
          const height = arcWidth / Math.max(aspect, 1.35)
          geometry = new THREE.CylinderGeometry(
            radius,
            radius,
            height,
            48,
            1,
            true,
            Math.PI - thetaLength / 2,
            thetaLength
          )
          // Flip UVs horizontally so image isn't mirrored on inside face
          const uv = geometry.attributes.uv
          for (let i = 0; i < uv.count; i++) {
            uv.setX(i, 1 - uv.getX(i))
          }
          uv.needsUpdate = true
        }

        const mesh = new THREE.Mesh(geometry, refs.material)
        if (isFull360) {
          // Align horizontal center (u=0.5, front windshield & TV) directly ahead along -Z,
          // left window (u=0.25) on -X (left), and right window (u=0.75) on +X (right)!
          mesh.rotation.y = -Math.PI / 2
        }
        refs.scene.add(mesh)
        refs.mesh = mesh

        const st = stateRef.current
        st.isFull360 = isFull360
        st.maxYaw = isFull360 ? Math.PI * 10 : 0.30
        st.maxPitch = isFull360 ? 1.15 : 0.13

        const angles = computeSeatTargetAngles(seat, isFull360, totalRows, hasDistinctZones)
        st.targetYaw = angles.yaw
        st.targetPitch = angles.pitch
        st.targetPosX = angles.posX
        st.targetPosZ = angles.posZ
        st.baseFov = angles.baseFov
        st.targetFov = angles.baseFov
        if (!refs.currentUrl) {
          st.yaw = angles.yaw
          st.pitch = angles.pitch
          st.posX = angles.posX
          st.posZ = angles.posZ
          st.fov = angles.baseFov
        }
        refs.currentUrl = imageUrl

        onDetectedRef.current?.(isFull360)
      },
      undefined,
      () => {
        // Fallback handled gracefully
      }
    )

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl])

  // Trigger Emirates-style optical zoom-dive & seat-accurate lateral/depth glide on seat click
  useEffect(() => {
    const st = stateRef.current
    const angles = computeSeatTargetAngles(seat, st.isFull360, totalRows, hasDistinctZones)
    st.targetYaw = angles.yaw
    st.targetPitch = angles.pitch
    st.targetPosX = angles.posX
    st.targetPosZ = angles.posZ
    st.baseFov = angles.baseFov

    if (prefersReducedMotion) {
      st.yaw = angles.yaw
      st.pitch = angles.pitch
      st.posX = angles.posX
      st.posZ = angles.posZ
      st.targetFov = angles.baseFov
      st.fov = angles.baseFov
      st.diving = false
      return
    }

    st.diving = true
    st.diveStart = performance.now()
    st.diveDuration = 540
    onDiveRef.current?.(true)
  }, [seat, totalRows, hasDistinctZones, prefersReducedMotion])

  // Day / Night realistic cabin color grade on the 3D Photo Box material
  useEffect(() => {
    const mat = sceneRefs.current.material
    if (!mat) return
    if (lightingMode === 'night') {
      mat.color.set('#96A8CC')
    } else {
      mat.color.set('#FFFFFF')
    }
  }, [lightingMode])

  // Reset camera look-around angle
  useEffect(() => {
    if (resetSignal === 0) return
    const st = stateRef.current
    const angles = computeSeatTargetAngles(seat, st.isFull360, totalRows, hasDistinctZones)
    st.targetYaw = angles.yaw
    st.targetPitch = angles.pitch
  }, [resetSignal, seat, totalRows, hasDistinctZones])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      yaw: stateRef.current.targetYaw,
      pitch: stateRef.current.targetPitch,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.x
      const dy = e.clientY - dragRef.current.y
      const nextYaw = dragRef.current.yaw + dx * (st.isFull360 ? 0.0052 : 0.0028)
      const nextPitch = dragRef.current.pitch + dy * (st.isFull360 ? 0.0038 : 0.002)
      st.targetYaw = st.isFull360 ? nextYaw : Math.max(-st.maxYaw, Math.min(st.maxYaw, nextYaw))
      st.targetPitch = Math.max(-st.maxPitch, Math.min(st.maxPitch, nextPitch))
      return
    }

    if (!prefersReducedMotion && e.pointerType === 'mouse') {
      const rect = e.currentTarget.getBoundingClientRect()
      const relX = (e.clientX - rect.left) / rect.width - 0.5
      const relY = (e.clientY - rect.top) / rect.height - 0.5
      st.hoverYaw = -relX * 0.06
      st.hoverPitch = -relY * 0.03
    }
  }

  const handlePointerUp = () => {
    dragRef.current.active = false
    setIsDragging(false)
  }

  if (webglFailed) {
    return (
      <img
        src={imageUrl}
        alt={`Tampilan kabin dari Kursi ${seat.id}`}
        className="h-full w-full object-cover"
      />
    )
  }

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          handlePointerUp()
          stateRef.current.hoverYaw = 0
          stateRef.current.hoverPitch = 0
        }}
        style={{ touchAction: 'pan-y' }}
        className={`h-full w-full select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      />

      {/* Warm Amber Evening Cabin Mood-Lighting Overlay (Night Mode) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          lightingMode === 'night' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 10%, rgba(245, 124, 0, 0.34) 0%, rgba(7, 26, 75, 0.28) 55%, rgba(7, 26, 75, 0.56) 100%)',
        }}
      />
    </div>
  )
}
