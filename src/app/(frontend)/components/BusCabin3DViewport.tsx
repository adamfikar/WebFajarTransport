'use client'

import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { BusDeckLayout, SeatNode } from '@/lib/seatLayouts'

interface BusCabin3DViewportProps {
  deck: BusDeckLayout
  busName: string
  seatConfigLabel: string
  selectedSeat: SeatNode
  lightingMode: 'day' | 'night'
  vipSeats: string[]
  prefersReducedMotion: boolean
  resetSignal: number
  gyroOffset?: { yaw: number; pitch: number } | null
  onAzimuthChange?: (deg: number) => void
  onFlightStateChange?: (flying: boolean) => void
}

interface SeatWorldCoord {
  x: number
  y: number
  z: number
  defaultYaw: number
}

// ============================================================================
// High-Craft Procedural Canvas Textures for Realistic Luxury Coach Materials
// ============================================================================
function createWoodFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#7C5A40'
  ctx.fillRect(0, 0, 512, 512)

  const planks = 6
  const plankW = 512 / planks
  for (let i = 0; i < planks; i++) {
    const shade = (i % 2 === 0 ? 1 : -1) * 10 + (i % 3) * 5
    ctx.fillStyle = `rgb(${124 + shade}, ${90 + Math.round(shade * 0.7)}, ${64 + Math.round(shade * 0.5)})`
    ctx.fillRect(i * plankW, 0, plankW - 2, 512)

    ctx.strokeStyle = 'rgba(46, 28, 16, 0.16)'
    ctx.lineWidth = 1.2
    for (let g = 0; g < 16; g++) {
      const gx = i * plankW + (g / 16) * plankW
      ctx.beginPath()
      ctx.moveTo(gx, 0)
      ctx.bezierCurveTo(gx + 3, 170, gx - 3, 340, gx + 1, 512)
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(32, 18, 10, 0.4)'
    ctx.fillRect((i + 1) * plankW - 2, 0, 2, 512)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1, 10)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createNavyFabricTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#24417A'
  ctx.fillRect(0, 0, 256, 256)

  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      const alt = ((x + y) / 6) % 2 === 0
      ctx.fillStyle = alt ? 'rgba(255,255,255,0.08)' : 'rgba(10,24,56,0.2)'
      ctx.fillRect(x, y, 3, 3)
    }
  }
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.16)'
  ctx.lineWidth = 1.5
  for (let i = -256; i < 512; i += 22) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + 256, 256)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Realistic luxury tour bus rear seatback: molded slate-navy contour, mesh magazine pocket, trim stitching */
function createSeatBackShellTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 384
  const ctx = canvas.getContext('2d')!

  // Soft vertical studio gradient on molded backrest shell
  const grad = ctx.createLinearGradient(0, 0, 0, 384)
  grad.addColorStop(0, '#33486E')
  grad.addColorStop(0.45, '#273959')
  grad.addColorStop(1, '#1E2C47')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 384)

  // Subtle side bolsters highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.fillRect(8, 12, 16, 360)
  ctx.fillRect(232, 12, 16, 360)

  // Recessed upper panel seam
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
  ctx.lineWidth = 2
  ctx.strokeRect(24, 34, 208, 130)

  // Black woven mesh magazine pocket (lower half of seatback)
  ctx.fillStyle = '#151E30'
  ctx.fillRect(28, 198, 200, 140)
  // Elastic top rim of magazine pocket
  ctx.fillStyle = '#475C82'
  ctx.fillRect(26, 194, 204, 10)
  // Diagonal mesh net grid
  ctx.strokeStyle = 'rgba(180, 198, 228, 0.28)'
  ctx.lineWidth = 1.5
  for (let i = -140; i < 240; i += 14) {
    ctx.beginPath()
    ctx.moveTo(28 + Math.max(0, i), 204 + Math.max(0, -i))
    ctx.lineTo(28 + Math.min(200, i + 134), 204 + Math.min(134, 200 - i))
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(228 - Math.max(0, i), 204 + Math.max(0, -i))
    ctx.lineTo(228 - Math.min(200, i + 134), 204 + Math.min(134, 200 - i))
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createTvScreenTexture(busName: string, seatConfigLabel: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, 512, 288)
  grad.addColorStop(0, '#08205C')
  grad.addColorStop(1, '#1242A8')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 288)

  ctx.fillStyle = '#F57C00'
  ctx.fillRect(0, 0, 512, 10)

  const sun = ctx.createRadialGradient(420, 72, 8, 420, 72, 95)
  sun.addColorStop(0, 'rgba(245, 124, 0, 0.55)')
  sun.addColorStop(1, 'rgba(245, 124, 0, 0)')
  ctx.fillStyle = sun
  ctx.fillRect(280, 0, 232, 200)

  ctx.fillStyle = '#FFB86C'
  ctx.font = 'bold 16px sans-serif'
  ctx.fillText('SELAMAT DATANG DI ARMADA', 32, 68)

  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 44px sans-serif'
  ctx.fillText('Fajar Transport', 32, 124)

  ctx.fillStyle = '#E2ECFA'
  ctx.font = 'italic 22px Georgia, serif'
  ctx.fillText('Sahabat Perjalanan Anda · Sejak 1990', 32, 160)

  ctx.fillStyle = 'rgba(255,255,255,0.14)'
  ctx.fillRect(32, 198, 448, 58)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 18px sans-serif'
  ctx.fillText(`${busName} (${seatConfigLabel})`, 48, 224)
  ctx.fillStyle = '#BFDBFE'
  ctx.font = '15px sans-serif'
  ctx.fillText('AC Kabin 21°C  •  Audio Karaoke Aktif  •  Selamat Menikmati Perjalanan', 48, 246)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createExteriorBackdropTexture(mode: 'day' | 'night'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const ctx = canvas.getContext('2d')!

  // Bright, crisp Indonesian morning sky or deep starry twilight
  const sky = ctx.createLinearGradient(0, 0, 0, 310)
  if (mode === 'day') {
    sky.addColorStop(0, '#5FA5EE')
    sky.addColorStop(0.45, '#B4DCF9')
    sky.addColorStop(0.82, '#FDE7C8')
    sky.addColorStop(1, '#F8CE90')
  } else {
    sky.addColorStop(0, '#040B22')
    sky.addColorStop(0.6, '#0E2454')
    sky.addColorStop(1, '#20366B')
  }
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 2048, 512)

  if (mode === 'day') {
    // Soft puffy sunlit clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
    for (let cx = 120; cx < 2048; cx += 310) {
      const cy = 95 + (cx % 50)
      ctx.beginPath()
      ctx.ellipse(cx, cy, 85, 22, 0, 0, Math.PI * 2)
      ctx.ellipse(cx + 42, cy - 12, 55, 20, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    const sunGrad = ctx.createRadialGradient(540, 180, 12, 540, 180, 150)
    sunGrad.addColorStop(0, 'rgba(255, 252, 238, 0.96)')
    sunGrad.addColorStop(0.35, 'rgba(255, 210, 140, 0.55)')
    sunGrad.addColorStop(1, 'rgba(255, 210, 140, 0)')
    ctx.fillStyle = sunGrad
    ctx.fillRect(380, 30, 320, 300)
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
    for (let i = 0; i < 160; i++) {
      const sx = (i * 197) % 2048
      const sy = (i * 73) % 210
      const sr = i % 3 === 0 ? 1.8 : 1.0
      ctx.beginPath()
      ctx.arc(sx, sy, sr, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Distant hazy mountain peaks
  ctx.beginPath()
  ctx.moveTo(0, 320)
  for (let x = 0; x <= 2048; x += 28) {
    const h =
      235 -
      Math.sin(x * 0.0045) * 48 -
      Math.cos(x * 0.011) * 28 -
      Math.sin(x * 0.023) * 10
    ctx.lineTo(x, h)
  }
  ctx.lineTo(2048, 512)
  ctx.lineTo(0, 512)
  ctx.closePath()
  ctx.fillStyle = mode === 'day' ? '#7AA794' : '#112240'
  ctx.fill()

  // Sunlit green Puncak / Parahyangan tea-plantation hills
  ctx.beginPath()
  ctx.moveTo(0, 355)
  for (let x = 0; x <= 2048; x += 20) {
    const h = 292 - Math.sin(x * 0.007 + 1.4) * 32 - Math.cos(x * 0.019) * 14
    ctx.lineTo(x, h)
  }
  ctx.lineTo(2048, 512)
  ctx.lineTo(0, 512)
  ctx.closePath()
  ctx.fillStyle = mode === 'day' ? '#4C8B5B' : '#0C1A30'
  ctx.fill()

  // Subtle tropical tree silhouettes along hillside ridge
  if (mode === 'day') {
    ctx.fillStyle = '#336B42'
    for (let x = 30; x < 2048; x += 48) {
      const baseH = 315 - Math.sin(x * 0.007 + 1.4) * 20
      ctx.beginPath()
      ctx.arc(x, baseH, 16 + (x % 11), 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Clean sunlit asphalt shoulder & silver highway guardrail
  ctx.fillStyle = mode === 'day' ? '#5E6875' : '#161E2E'
  ctx.fillRect(0, 372, 2048, 140)
  ctx.fillStyle = mode === 'day' ? '#E8EEF5' : '#5D6E8A'
  ctx.fillRect(0, 366, 2048, 5)

  if (mode === 'night') {
    for (let x = 40; x < 2048; x += 96) {
      const glow = ctx.createRadialGradient(x, 355, 1, x, 355, 18)
      glow.addColorStop(0, 'rgba(255, 190, 115, 0.92)')
      glow.addColorStop(1, 'rgba(255, 190, 115, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(x - 18, 337, 36, 36)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createEmergencyBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#D92D20'
  ctx.fillRect(0, 0, 256, 96)
  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = 5
  ctx.strokeRect(8, 8, 240, 80)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 26px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('PINTU DARURAT', 128, 48)
  ctx.font = 'bold 16px sans-serif'
  ctx.fillText('EMERGENCY EXIT', 128, 74)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Rounded rectangle THREE.Shape helper for sculpted, non-boxy coach seats & headrests */
function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  const r = Math.min(radius, width / 2, height / 2)
  s.moveTo(x + r, y)
  s.lineTo(x + width - r, y)
  s.quadraticCurveTo(x + width, y, x + width, y + r)
  s.lineTo(x + width, y + height - r)
  s.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  s.lineTo(x + r, y + height)
  s.quadraticCurveTo(x, y + height, x, y + height - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

function computeSeatWorldMap(deck: BusDeckLayout): {
  coords: Map<string, SeatWorldCoord>
  cabinHalfWidth: number
  cabinLength: number
  rowPitch: number
} {
  const isMedium = deck.preset === 'medium-29-2-2'
  const is60 = deck.preset === 'big-60-2-3'

  const cabinHalfWidth = isMedium ? 1.12 : 1.28
  const rowPitch = is60 ? 0.78 : isMedium ? 0.82 : 0.86
  const startZ = 1.95
  const coords = new Map<string, SeatWorldCoord>()

  for (const seat of deck.seats) {
    let x = 0
    let z = startZ

    if (seat.bank === 'guide') {
      x = -0.68
      z = 1.05
    } else if (seat.bank === 'rear') {
      z = startZ + (deck.totalRows - 1) * rowPitch + 0.14
      const count = deck.rearSeatsCount
      const idx = seat.colLabel.charCodeAt(0) - 65
      const span = cabinHalfWidth * 2 - 0.38
      x = -span / 2 + (idx / Math.max(count - 1, 1)) * span
    } else {
      z = startZ + (seat.row - 1) * rowPitch
      if (is60) {
        const colX: Record<string, number> = {
          A: -1.0,
          B: -0.54,
          C: 0.16,
          D: 0.6,
          E: 1.04,
        }
        x = colX[seat.colLabel] ?? 0
      } else {
        const outer = cabinHalfWidth - 0.28
        const inner = cabinHalfWidth - 0.75
        const colX: Record<string, number> = {
          A: -outer,
          B: -inner,
          C: inner,
          D: outer,
        }
        x = colX[seat.colLabel] ?? 0
      }
    }

    // Gentle natural inward gaze angle revealing both window scenery AND aisle/TV
    const defaultYaw = seat.isWindow ? (seat.xPct < 50 ? -0.1 : 0.1) : 0

    coords.set(seat.id, {
      x,
      // Elevated natural passenger eye height (1.39m) cleanly reveals aisle wood floor, legroom, headrests & TVs!
      y: 1.39,
      z: z - 0.08,
      defaultYaw,
    })
  }

  const cabinLength = startZ + deck.totalRows * rowPitch + 0.65
  return { coords, cabinHalfWidth, cabinLength, rowPitch }
}

export function BusCabin3DViewport({
  deck,
  busName,
  seatConfigLabel,
  selectedSeat,
  lightingMode,
  vipSeats,
  prefersReducedMotion,
  resetSignal,
  gyroOffset,
  onAzimuthChange,
  onFlightStateChange,
}: BusCabin3DViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglError, setWebglError] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const cameraStateRef = useRef({
    pos: new THREE.Vector3(-0.96, 1.39, 3.6),
    yaw: 0,
    pitch: -0.07,
    targetYaw: 0,
    targetPitch: -0.07,
    hoverYaw: 0,
    hoverPitch: 0,
    flying: false,
    flightStart: 0,
    flightDuration: 760,
    p0: new THREE.Vector3(),
    p1: new THREE.Vector3(),
    p2: new THREE.Vector3(),
    startYaw: 0,
    endYaw: 0,
  })

  const seatWorldRef = useRef<Map<string, SeatWorldCoord>>(new Map())
  const lightingRefs = useRef<{
    ambientFill?: THREE.AmbientLight
    hemi?: THREE.HemisphereLight
    sun?: THREE.DirectionalLight
    rearFill?: THREE.DirectionalLight
    cabinLights: THREE.PointLight[]
    ledStripMat?: THREE.MeshStandardMaterial
    backdropMat?: THREE.MeshBasicMaterial
    dayTex?: THREE.CanvasTexture
    nightTex?: THREE.CanvasTexture
  }>({ cabinLights: [] })
  const vipRibbonMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map())

  const dragRef = useRef<{ active: boolean; x: number; y: number; yaw: number; pitch: number }>({
    active: false,
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
  })
  const gyroRef = useRef<{ yaw: number; pitch: number } | null>(null)
  const onAzimuthRef = useRef(onAzimuthChange)
  const onFlightRef = useRef(onFlightStateChange)
  const lastReportedDegRef = useRef(0)

  onAzimuthRef.current = onAzimuthChange
  onFlightRef.current = onFlightStateChange
  gyroRef.current = gyroOffset || null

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
      setWebglError(true)
      return
    }

    setWebglError(false)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#132954')

    const camera = new THREE.PerspectiveCamera(
      70,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.08,
      90
    )

    const { coords, cabinHalfWidth, cabinLength, rowPitch } = computeSeatWorldMap(deck)
    seatWorldRef.current = coords
    const is60 = deck.preset === 'big-60-2-3'
    const cabinHeight = 2.22
    const seatWidth = is60 ? 0.39 : 0.43

    const woodTex = createWoodFloorTexture()
    const fabricTex = createNavyFabricTexture()
    const seatBackTex = createSeatBackShellTexture()
    const tvTex = createTvScreenTexture(busName, seatConfigLabel)
    const dayTex = createExteriorBackdropTexture('day')
    const nightTex = createExteriorBackdropTexture('night')
    const exitTex = createEmergencyBadgeTexture()

    const disposables: Array<{ dispose: () => void }> = [
      woodTex,
      fabricTex,
      seatBackTex,
      tvTex,
      dayTex,
      nightTex,
      exitTex,
    ]

    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m)
      return m
    }
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g)
      return g
    }

    // Calibrated bright luxury interior materials (no crushed black shadows!)
    const matFloorWood = trackMat(
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.42, metalness: 0.06 })
    )
    const matDeckCarpet = trackMat(
      new THREE.MeshStandardMaterial({ color: '#33435E', roughness: 0.85 })
    )
    const matWallIvory = trackMat(
      new THREE.MeshStandardMaterial({ color: '#EEF2F7', roughness: 0.58 })
    )
    const matWallLowerTrim = trackMat(
      new THREE.MeshStandardMaterial({ color: '#D6DFEC', roughness: 0.62 })
    )
    const matCeilingIvory = trackMat(
      new THREE.MeshStandardMaterial({ color: '#F7F9FC', roughness: 0.65 })
    )
    const matPillarSlate = trackMat(
      new THREE.MeshStandardMaterial({ color: '#314361', roughness: 0.48, metalness: 0.12 })
    )
    const matAluminum = trackMat(
      new THREE.MeshStandardMaterial({ color: '#C6D1E0', roughness: 0.3, metalness: 0.68 })
    )
    const matSeatFabric = trackMat(
      new THREE.MeshStandardMaterial({ map: fabricTex, roughness: 0.78 })
    )
    const matSeatRearShell = trackMat(
      new THREE.MeshStandardMaterial({ map: seatBackTex, roughness: 0.52, metalness: 0.08 })
    )
    const matSeatTrim = trackMat(
      new THREE.MeshStandardMaterial({ color: '#34476B', roughness: 0.55 })
    )
    const matHeadrest = trackMat(
      new THREE.MeshStandardMaterial({ color: '#FAFBFD', roughness: 0.8 })
    )
    const matCurtain = trackMat(
      new THREE.MeshStandardMaterial({ color: '#1749B8', roughness: 0.84 })
    )
    const matLedStrip = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFF0D6',
        emissive: new THREE.Color('#FF9829'),
        emissiveIntensity: 1.5,
        roughness: 0.2,
      })
    )
    const matVipGold = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#F57C00',
        emissive: new THREE.Color('#F57C00'),
        emissiveIntensity: 0.4,
        roughness: 0.35,
      })
    )
    const matGlass = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#AED4FF',
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        metalness: 0.12,
      })
    )
    const matTvFrame = trackMat(
      new THREE.MeshStandardMaterial({ color: '#141F36', roughness: 0.35, metalness: 0.35 })
    )
    const matTvScreen = trackMat(new THREE.MeshBasicMaterial({ map: tvTex }))
    const matExitBadge = trackMat(new THREE.MeshBasicMaterial({ map: exitTex }))

    // ------------------------------------------------------------------------
    // 1. Exterior 360° Scenic Indonesian Mountain Highway Backdrop
    // ------------------------------------------------------------------------
    const backdropGeo = trackGeo(new THREE.CylinderGeometry(28, 28, 16, 48, 1, true))
    const backdropMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: lightingMode === 'night' ? nightTex : dayTex,
        side: THREE.BackSide,
      })
    )
    const backdrop = new THREE.Mesh(backdropGeo, backdropMat)
    backdrop.position.set(0, 2.2, cabinLength * 0.45)
    scene.add(backdrop)

    const road = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(16, 55)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#4B5563', roughness: 0.88 }))
    )
    road.rotation.x = -Math.PI / 2
    road.position.set(0, -0.95, -24)
    scene.add(road)

    // ------------------------------------------------------------------------
    // 2. Cabin Shell: Wood-Plank Aisle, Raised Decks, Bright Ivory Walls & Racks
    // ------------------------------------------------------------------------
    const floorMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(cabinHalfWidth * 2 + 0.1, 0.1, cabinLength + 1.2)),
      matFloorWood
    )
    floorMesh.position.set(0, -0.05, cabinLength / 2)
    scene.add(floorMesh)

    const leftPlatformW = is60 ? 0.92 : 0.9
    const rightPlatformW = is60 ? 1.3 : 0.9
    const stairZ = deck.preset === 'medium-29-2-2' ? 1.38 : is60 ? 2.24 : 3.16
    const leftDeckStartZ = stairZ + 0.08
    const leftDeckLen = Math.max(2, cabinLength + 0.4 - leftDeckStartZ)
    const leftDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(leftPlatformW, 0.09, leftDeckLen)),
      matDeckCarpet
    )
    leftDeck.position.set(
      -cabinHalfWidth + leftPlatformW / 2,
      0.045,
      leftDeckStartZ + leftDeckLen / 2
    )
    scene.add(leftDeck)

    const rightDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(rightPlatformW, 0.09, cabinLength - 1.0)),
      matDeckCarpet
    )
    rightDeck.position.set(cabinHalfWidth - rightPlatformW / 2, 0.045, cabinLength / 2 + 0.4)
    scene.add(rightDeck)

    // Bright Aluminum Aisle Step Edge Trim (catches light & defines the wood aisle crisply!)
    const trimL = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.02, leftDeckLen)),
      matAluminum
    )
    trimL.position.set(-cabinHalfWidth + leftPlatformW, 0.09, leftDeckStartZ + leftDeckLen / 2)
    const trimR = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.02, cabinLength - 1.0)),
      matAluminum
    )
    trimR.position.set(cabinHalfWidth - rightPlatformW, 0.09, cabinLength / 2 + 0.4)
    scene.add(trimL, trimR)

    // Lower interior walls + horizontal window sill rail
    const lowerWallGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.88, cabinLength + 0.8))
    const sillGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.05, cabinLength + 0.6))
    for (const side of [-1, 1]) {
      const lowerWall = new THREE.Mesh(lowerWallGeo, matWallLowerTrim)
      lowerWall.position.set(side * (cabinHalfWidth + 0.03), 0.44, cabinLength / 2)
      scene.add(lowerWall)

      const sill = new THREE.Mesh(sillGeo, matWallIvory)
      sill.position.set(side * (cabinHalfWidth - 0.01), 0.89, cabinLength / 2)
      scene.add(sill)
    }

    // Subtle Tinted Panoramic Window Glass + Top/Bottom Brushed Mullion Frames
    const glassGeo = trackGeo(new THREE.PlaneGeometry(cabinLength - 0.4, 1.08))
    const mullionGeo = trackGeo(new THREE.BoxGeometry(0.03, 0.035, cabinLength - 0.2))
    for (const side of [-1, 1]) {
      const glass = new THREE.Mesh(glassGeo, matGlass)
      glass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2
      glass.position.set(side * cabinHalfWidth, 1.44, cabinLength / 2 + 0.2)
      scene.add(glass)

      const topFrame = new THREE.Mesh(mullionGeo, matAluminum)
      topFrame.position.set(side * (cabinHalfWidth - 0.01), 1.97, cabinLength / 2 + 0.2)
      scene.add(topFrame)
    }

    // Window Pillars + Sculpted Pleated Royal-Blue Curtains with Silver Tie-Back Bands!
    const pillarGeo = trackGeo(new THREE.BoxGeometry(0.075, 1.12, 0.085))
    const pleatGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.028, 1.02, 8))
    const tieBandGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.045, 0.16))
    const pillarCount = Math.ceil(cabinLength / 1.55)
    for (let i = 0; i <= pillarCount; i++) {
      const pz = 1.25 + i * 1.55
      if (pz > cabinLength + 0.1) break

      for (const side of [-1, 1]) {
        const pillar = new THREE.Mesh(pillarGeo, matPillarSlate)
        pillar.position.set(side * (cabinHalfWidth + 0.01), 1.46, pz)
        scene.add(pillar)

        // 3 vertical pleated folds per curtain + brushed silver tie-back strap
        for (let f = 0; f < 3; f++) {
          const pleat = new THREE.Mesh(pleatGeo, matCurtain)
          pleat.position.set(side * (cabinHalfWidth - 0.045), 1.43, pz + 0.075 + f * 0.042)
          scene.add(pleat)
        }
        const tie = new THREE.Mesh(tieBandGeo, matAluminum)
        tie.position.set(side * (cabinHalfWidth - 0.05), 1.26, pz + 0.115)
        scene.add(tie)
      }
    }

    // Emergency Exit Sign on exact right cabin wall
    const exitZ = 1.95 + (deck.emergencyExitRow - 1) * rowPitch
    const exitSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.56, 0.22)), matExitBadge)
    exitSign.rotation.y = -Math.PI / 2
    exitSign.position.set(cabinHalfWidth - 0.02, 1.88, exitZ)
    scene.add(exitSign)

    // Bright Sculpted Ceiling + Chamfered Overhead Luggage Racks + Warm Amber LED Cove Strips
    const ceiling = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(cabinHalfWidth * 2 + 0.2, 0.12, cabinLength + 1.2)),
      matCeilingIvory
    )
    ceiling.position.set(0, cabinHeight + 0.06, cabinLength / 2)
    scene.add(ceiling)

    const rackGeo = trackGeo(new THREE.BoxGeometry(0.52, 0.2, cabinLength - 0.6))
    const rackLipGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, cabinLength - 0.6, 12))
    const ledGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.035, cabinLength - 0.8))
    const acPodGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.075, 0.035, 14))
    for (const side of [-1, 1]) {
      const rack = new THREE.Mesh(rackGeo, matWallIvory)
      rack.position.set(side * (cabinHalfWidth - 0.26), cabinHeight - 0.17, cabinLength / 2 + 0.3)
      scene.add(rack)

      // Smooth rounded inner bullnose lip on overhead rack
      const lip = new THREE.Mesh(rackLipGeo, matWallIvory)
      lip.rotation.x = Math.PI / 2
      lip.position.set(side * (cabinHalfWidth - 0.52), cabinHeight - 0.22, cabinLength / 2 + 0.3)
      scene.add(lip)

      const led = new THREE.Mesh(ledGeo, matLedStrip)
      led.position.set(side * (cabinHalfWidth - 0.56), cabinHeight - 0.08, cabinLength / 2 + 0.3)
      scene.add(led)

      for (let r = 1; r <= deck.totalRows; r++) {
        const pod = new THREE.Mesh(acPodGeo, matPillarSlate)
        pod.position.set(
          side * (cabinHalfWidth - 0.31),
          cabinHeight - 0.28,
          1.95 + (r - 1) * rowPitch
        )
        scene.add(pod)
      }
    }

    const rearWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(cabinHalfWidth * 2 + 0.12, cabinHeight, 0.12)),
      matWallIvory
    )
    rearWall.position.set(0, cabinHeight / 2, cabinLength + 0.45)
    scene.add(rearWall)

    // ------------------------------------------------------------------------
    // 3. Front Cockpit + Refined Stairwell Partition with Aluminum Handrails
    // ------------------------------------------------------------------------
    const dash = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(cabinHalfWidth * 2, 0.78, 0.65)),
      matPillarSlate
    )
    dash.position.set(0, 0.39, 0.28)
    scene.add(dash)

    // RHD Steering Wheel (+X side)
    const wheelRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.2, 0.025, 10, 24)),
      matTvFrame
    )
    wheelRing.position.set(cabinHalfWidth - 0.48, 0.94, 0.68)
    wheelRing.rotation.x = Math.PI * 0.32
    scene.add(wheelRing)

    const driverSeat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.7, 0.4)),
      matSeatTrim
    )
    driverSeat.position.set(cabinHalfWidth - 0.48, 0.62, 1.12)
    scene.add(driverSeat)

    // Clean sleek front-left entry glass partition & metallic double handrail (aligned per exact bus denah!)
    const stairPanel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.84, 0.76, 0.045)),
      matWallLowerTrim
    )
    stairPanel.position.set(-cabinHalfWidth + 0.44, 0.44, stairZ)
    scene.add(stairPanel)

    const stairTopRail = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.86, 10)),
      matAluminum
    )
    stairTopRail.rotation.z = Math.PI / 2
    stairTopRail.position.set(-cabinHalfWidth + 0.44, 0.92, stairZ)
    scene.add(stairTopRail)

    const stairVerticalPole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 1.85, 10)),
      matAluminum
    )
    stairVerticalPole.position.set(-cabinHalfWidth + 0.86, 0.98, stairZ)
    scene.add(stairVerticalPole)

    // ------------------------------------------------------------------------
    // 4. Overhead Widescreen LCD TV Monitors (Front + Middle for Big Buses)
    // ------------------------------------------------------------------------
    const tvZPositions = deck.tvMarkersAtRows.map((row) =>
      row === 1 ? 0.92 : 1.95 + (row - 1) * rowPitch - 0.25
    )
    const tvFrameGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.44, 0.05))
    const tvPlaneGeo = trackGeo(new THREE.PlaneGeometry(0.7, 0.38))
    for (const tz of tvZPositions) {
      const tvGroup = new THREE.Group()
      tvGroup.position.set(0, cabinHeight - 0.34, tz)
      const frame = new THREE.Mesh(tvFrameGeo, matTvFrame)
      const screen = new THREE.Mesh(tvPlaneGeo, matTvScreen)
      screen.position.z = 0.028
      tvGroup.add(frame, screen)
      scene.add(tvGroup)
    }

    // ------------------------------------------------------------------------
    // 5. Sculpted Ergonomic Touring Coach Seats (Rounded Headrest + Grab Bar + Mesh Pocket!)
    // ------------------------------------------------------------------------
    const cushionShape = createRoundedRectShape(seatWidth, 0.13, 0.045)
    const cushionGeo = trackGeo(
      new THREE.ExtrudeGeometry(cushionShape, { depth: 0.42, bevelEnabled: false })
    )
    cushionGeo.center()

    const backrestShape = createRoundedRectShape(seatWidth, 0.62, 0.08)
    const backrestGeo = trackGeo(
      new THREE.ExtrudeGeometry(backrestShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 3,
      })
    )
    backrestGeo.center()

    const rearShellPlaneGeo = trackGeo(new THREE.PlaneGeometry(seatWidth - 0.05, 0.56))

    // Sculpted soft-pillow rounded white antimacassar headrest cover
    const headrestShape = createRoundedRectShape(seatWidth - 0.09, 0.19, 0.065)
    const headrestGeo = trackGeo(
      new THREE.ExtrudeGeometry(headrestShape, {
        depth: 0.115,
        bevelEnabled: true,
        bevelThickness: 0.016,
        bevelSize: 0.016,
        bevelSegments: 3,
      })
    )
    headrestGeo.center()

    // Brushed aluminum horizontal grab-handle bar on rear shoulder of every seat!
    const grabBarGeo = trackGeo(
      new THREE.CylinderGeometry(0.012, 0.012, seatWidth - 0.16, 10)
    )
    const grabBracketGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 8))
    const armGeo = trackGeo(new THREE.BoxGeometry(0.042, 0.055, 0.34))
    const legGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.34, 0.075))
    const vipRibbonGeo = trackGeo(new THREE.BoxGeometry(seatWidth - 0.1, 0.038, 0.145))

    const vipRibbonMap = new Map<string, THREE.Mesh>()

    for (const seat of deck.seats) {
      const world = coords.get(seat.id)
      if (!world) continue

      const baseY = seat.bank === 'guide' ? 0.0 : 0.09
      const seatZ = world.z + 0.08

      const seatGroup = new THREE.Group()
      seatGroup.position.set(world.x, baseY, seatZ)

      const leg = new THREE.Mesh(legGeo, matPillarSlate)
      leg.position.set(0, 0.17, 0.02)
      seatGroup.add(leg)

      const cushion = new THREE.Mesh(cushionGeo, matSeatFabric)
      cushion.position.set(0, 0.38, -0.04)
      seatGroup.add(cushion)

      // Sculpted ergonomic reclined backrest (tilted comfortably 11°)
      const backGroup = new THREE.Group()
      backGroup.position.set(0, 0.71, 0.17)
      backGroup.rotation.x = 0.19

      const backrest = new THREE.Mesh(backrestGeo, matSeatFabric)
      backGroup.add(backrest)

      // Detailed rear shell face with woven mesh magazine pocket texture (+Z face)
      const rearFace = new THREE.Mesh(rearShellPlaneGeo, matSeatRearShell)
      rearFace.position.set(0, -0.01, 0.066)
      backGroup.add(rearFace)

      // Brushed aluminum horizontal grab-handle bar on rear shoulder
      const grabBar = new THREE.Mesh(grabBarGeo, matAluminum)
      grabBar.rotation.z = Math.PI / 2
      grabBar.position.set(0, 0.13, 0.095)
      backGroup.add(grabBar)

      for (const gx of [-(seatWidth - 0.18) / 2, (seatWidth - 0.18) / 2]) {
        const brk = new THREE.Mesh(grabBracketGeo, matAluminum)
        brk.rotation.x = Math.PI / 2
        brk.position.set(gx, 0.13, 0.075)
        backGroup.add(brk)
      }

      // Sculpted rounded white cotton headrest cover
      const headrest = new THREE.Mesh(headrestGeo, matHeadrest)
      headrest.position.set(0, 0.24, 0.0)
      backGroup.add(headrest)

      // Optional VIP / Panitia sunrise gold ribbon
      const vipRibbon = new THREE.Mesh(vipRibbonGeo, matVipGold)
      vipRibbon.position.set(0, 0.34, 0.0)
      vipRibbon.visible = vipSeats.includes(seat.id)
      backGroup.add(vipRibbon)
      vipRibbonMap.set(seat.id, vipRibbon)

      seatGroup.add(backGroup)

      // Rounded armrests
      const armOffset = seatWidth / 2 - 0.01
      const armL = new THREE.Mesh(armGeo, matSeatTrim)
      armL.position.set(-armOffset, 0.54, 0.0)
      const armR = new THREE.Mesh(armGeo, matSeatTrim)
      armR.position.set(armOffset, 0.54, 0.0)
      seatGroup.add(armL, armR)

      scene.add(seatGroup)
    }

    vipRibbonMeshesRef.current = vipRibbonMap

    // ------------------------------------------------------------------------
    // 6. Balanced Studio + Cabin Lighting Rig (Bright, Airy, Zero Crushed Blacks!)
    // ------------------------------------------------------------------------
    const ambientFill = new THREE.AmbientLight('#F2F7FF', 0.92)
    scene.add(ambientFill)

    const hemiLight = new THREE.HemisphereLight('#FFFFFF', '#9DB0CC', 1.25)
    scene.add(hemiLight)

    const sunLight = new THREE.DirectionalLight('#FFF6E3', 1.15)
    sunLight.position.set(-7, 5, -2)
    scene.add(sunLight)

    // Soft rear-upper interior bounce light so seatbacks, mesh pockets & grab handles shine cleanly
    const rearFill = new THREE.DirectionalLight('#E3EEFF', 0.75)
    rearFill.position.set(4, 6, 12)
    scene.add(rearFill)

    const cabinLights: THREE.PointLight[] = []
    for (let z = 2.0; z < cabinLength; z += 2.8) {
      const pt = new THREE.PointLight('#FFE0B2', 1.05, 7.5, 1.4)
      pt.position.set(0, cabinHeight - 0.25, z)
      scene.add(pt)
      cabinLights.push(pt)
    }

    lightingRefs.current = {
      ambientFill,
      hemi: hemiLight,
      sun: sunLight,
      rearFill,
      cabinLights,
      ledStripMat: matLedStrip,
      backdropMat,
      dayTex,
      nightTex,
    }

    const initialCoord = coords.get(selectedSeat.id) || coords.values().next().value
    if (initialCoord) {
      cameraStateRef.current.pos.set(initialCoord.x, initialCoord.y, initialCoord.z)
      cameraStateRef.current.yaw = initialCoord.defaultYaw
      cameraStateRef.current.targetYaw = initialCoord.defaultYaw
      cameraStateRef.current.pitch = -0.07
      cameraStateRef.current.targetPitch = -0.07
      cameraStateRef.current.flying = false
    }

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
    const tempEuler = new THREE.Euler(0, 0, 0, 'YXZ')

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      if (!isVisible || document.hidden) return

      const st = cameraStateRef.current

      if (st.flying) {
        const rawT = Math.min(1, (now - st.flightStart) / st.flightDuration)
        const t = 1 - Math.pow(1 - rawT, 3.4)
        const inv = 1 - t

        st.pos.set(
          inv * inv * st.p0.x + 2 * inv * t * st.p1.x + t * t * st.p2.x,
          inv * inv * st.p0.y + 2 * inv * t * st.p1.y + t * t * st.p2.y,
          inv * inv * st.p0.z + 2 * inv * t * st.p1.z + t * t * st.p2.z
        )
        st.targetYaw = st.startYaw + (st.endYaw - st.startYaw) * t
        st.yaw += (st.targetYaw - st.yaw) * 0.22
        st.pitch += (st.targetPitch - st.pitch) * 0.22

        if (rawT >= 1) {
          st.flying = false
          st.pos.copy(st.p2)
          onFlightRef.current?.(false)
        }
      } else {
        const g = gyroRef.current
        const goalYaw = st.targetYaw + st.hoverYaw + (g ? g.yaw : 0)
        const goalPitch = Math.max(
          -0.55,
          Math.min(0.45, st.targetPitch + st.hoverPitch + (g ? g.pitch : 0))
        )
        st.yaw += (goalYaw - st.yaw) * 0.14
        st.pitch += (goalPitch - st.pitch) * 0.14
      }

      camera.position.copy(st.pos)
      tempEuler.set(st.pitch, st.yaw, 0, 'YXZ')
      camera.quaternion.setFromEuler(tempEuler)

      const deg = Math.round(((-st.yaw * 180) / Math.PI) % 360)
      const normalizedDeg = deg > 180 ? deg - 360 : deg < -180 ? deg + 360 : deg
      if (Math.abs(normalizedDeg - lastReportedDegRef.current) >= 2) {
        lastReportedDegRef.current = normalizedDeg
        onAzimuthRef.current?.(normalizedDeg)
      }

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      for (const item of disposables) {
        item.dispose()
      }
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck.preset, busName, seatConfigLabel])

  // Smooth Curved 3D Aisle-Flight Animation when switching seats
  useEffect(() => {
    const target = seatWorldRef.current.get(selectedSeat.id)
    if (!target) return
    const st = cameraStateRef.current

    const dist = Math.hypot(target.x - st.pos.x, target.z - st.pos.z)
    if (dist < 0.02) return

    if (prefersReducedMotion) {
      st.pos.set(target.x, target.y, target.z)
      st.yaw = target.defaultYaw
      st.targetYaw = target.defaultYaw
      st.pitch = -0.07
      st.targetPitch = -0.07
      st.flying = false
      return
    }

    st.p0.copy(st.pos)
    st.p2.set(target.x, target.y, target.z)
    const liftY = Math.min(1.78, 1.44 + dist * 0.07)
    const aisleBlend = dist > 1.2 ? 0 : (st.p0.x + st.p2.x) * 0.5
    st.p1.set(aisleBlend, liftY, (st.p0.z + st.p2.z) * 0.5)

    st.startYaw = st.yaw
    st.endYaw = target.defaultYaw
    st.targetPitch = -0.07
    st.flightStart = performance.now()
    st.flightDuration = Math.min(920, Math.max(520, 460 + dist * 55))
    st.flying = true
    onFlightRef.current?.(true)
  }, [selectedSeat.id, prefersReducedMotion])

  // Day / Night 3D Lighting Transition
  useEffect(() => {
    const refs = lightingRefs.current
    if (!refs.ambientFill || !refs.hemi || !refs.sun || !refs.rearFill || !refs.ledStripMat || !refs.backdropMat)
      return

    if (lightingMode === 'night') {
      refs.ambientFill.intensity = 0.34
      refs.ambientFill.color.set('#5C74A8')
      refs.hemi.intensity = 0.48
      refs.hemi.color.set('#5B75AD')
      refs.hemi.groundColor.set('#1C263B')
      refs.sun.intensity = 0.14
      refs.rearFill.intensity = 0.25
      refs.ledStripMat.emissiveIntensity = 3.4
      refs.cabinLights.forEach((pt) => {
        pt.intensity = 2.6
        pt.color.set('#FFAE57')
      })
      if (refs.nightTex) {
        refs.backdropMat.map = refs.nightTex
        refs.backdropMat.needsUpdate = true
      }
    } else {
      refs.ambientFill.intensity = 0.92
      refs.ambientFill.color.set('#F2F7FF')
      refs.hemi.intensity = 1.25
      refs.hemi.color.set('#FFFFFF')
      refs.hemi.groundColor.set('#9DB0CC')
      refs.sun.intensity = 1.15
      refs.rearFill.intensity = 0.75
      refs.ledStripMat.emissiveIntensity = 1.5
      refs.cabinLights.forEach((pt) => {
        pt.intensity = 1.05
        pt.color.set('#FFE0B2')
      })
      if (refs.dayTex) {
        refs.backdropMat.map = refs.dayTex
        refs.backdropMat.needsUpdate = true
      }
    }
  }, [lightingMode, deck.preset])

  useEffect(() => {
    const set = new Set(vipSeats)
    vipRibbonMeshesRef.current.forEach((mesh, seatId) => {
      mesh.visible = set.has(seatId)
    })
  }, [vipSeats])

  useEffect(() => {
    if (resetSignal === 0) return
    const target = seatWorldRef.current.get(selectedSeat.id)
    cameraStateRef.current.targetYaw = target?.defaultYaw ?? 0
    cameraStateRef.current.targetPitch = -0.07
  }, [resetSignal, selectedSeat.id])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      yaw: cameraStateRef.current.targetYaw,
      pitch: cameraStateRef.current.targetPitch,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.x
      const dy = e.clientY - dragRef.current.y
      cameraStateRef.current.targetYaw = dragRef.current.yaw + dx * 0.0055
      cameraStateRef.current.targetPitch = Math.max(
        -0.52,
        Math.min(0.42, dragRef.current.pitch + dy * 0.0038)
      )
      return
    }

    if (!prefersReducedMotion && e.pointerType === 'mouse') {
      const rect = e.currentTarget.getBoundingClientRect()
      const relX = (e.clientX - rect.left) / rect.width - 0.5
      const relY = (e.clientY - rect.top) / rect.height - 0.5
      cameraStateRef.current.hoverYaw = -relX * 0.12
      cameraStateRef.current.hoverPitch = -relY * 0.06
    }
  }

  const handlePointerUp = () => {
    dragRef.current.active = false
    setIsDragging(false)
  }

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#071A4B] p-6 text-center text-sm text-white">
        Mode 3D WebGL tidak didukung di browser ini. Silakan alihkan ke tab{' '}
        <strong className="ml-1">Foto</strong> di kanan atas.
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp()
        cameraStateRef.current.hoverYaw = 0
        cameraStateRef.current.hoverPitch = 0
      }}
      style={{ touchAction: 'pan-y' }}
      className={`h-full w-full select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    />
  )
}
