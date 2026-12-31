'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Expand,
  Image as ImageIcon,
  Maximize2,
  Moon,
  RotateCcw,
  Share2,
  ShieldAlert,
  Star,
  Sun,
  X,
} from 'lucide-react'
import type { BusDTO, SiteSettingsDTO } from '@/seed/defaultData'
import { generateBusDeckLayout, type SeatNode } from '@/lib/seatLayouts'
import { buildFleetPovWaUrl, buildSharePovToGroupWaUrl } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

const BusCabin360PhotoViewport = dynamic(
  () => import('./BusCabin360PhotoViewport').then((m) => m.BusCabin360PhotoViewport),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#071A4B] text-xs font-semibold text-[#CBD8EE]">
        Memuat ruang foto 360°…
      </div>
    ),
  }
)

const BusCabin3DViewport = dynamic(
  () => import('./BusCabin3DViewport').then((m) => m.BusCabin3DViewport),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#071A4B] text-xs font-semibold text-[#CBD8EE]">
        Memuat kabin 3D interaktif…
      </div>
    ),
  }
)

interface FleetSeatPovExplorerProps {
  buses: BusDTO[]
  settings: SiteSettingsDTO
  initialBusSlug?: string
  compactHeader?: boolean
}

const CAMERA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function FleetSeatPovExplorer({
  buses,
  settings,
  initialBusSlug: propBusSlug,
  compactHeader = false,
}: FleetSeatPovExplorerProps) {
  const searchParams = useSearchParams()
  const prefersReducedMotion = useReducedMotion()

  const initialBusSlug = useMemo(() => {
    if (propBusSlug && buses.some((b) => b.slug === propBusSlug)) return propBusSlug
    const paramBus = searchParams.get('bus')
    if (paramBus && buses.some((b) => b.slug === paramBus)) return paramBus
    return buses[0]?.slug || 'big-bus-45'
  }, [buses, propBusSlug, searchParams])

  const [activeBusSlug, setActiveBusSlug] = useState(initialBusSlug)
  const activeBus = useMemo(
    () => buses.find((b) => b.slug === activeBusSlug) || buses[0],
    [buses, activeBusSlug]
  )

  const deck = useMemo(
    () => generateBusDeckLayout(activeBus?.layoutPreset || 'big-45-2-2'),
    [activeBus?.layoutPreset]
  )

  const [selectedSeatId, setSelectedSeatId] = useState<string>(() => {
    const paramSeat = searchParams.get('seat')
    if (paramSeat && deck.seats.some((s) => s.id === paramSeat)) return paramSeat
    return activeBus?.defaultSeatId || deck.seats[0]?.id || '3A'
  })

  const [lightingMode, setLightingMode] = useState<'day' | 'night'>(() =>
    searchParams.get('lighting') === 'night' ? 'night' : 'day'
  )
  // Default to Photorealistic 3D Photo Box (Opsi 1 — auto-detects 2:1 360° equirectangular panoramas!)
  // while preserving the interactive 3D Kabin WebGL mode as a 1-click toggle!
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo')
  const [isTrue360Photo, setIsTrue360Photo] = useState(false)
  const [vipMarkingMode, setVipMarkingMode] = useState(false)
  const [vipSeatsByBus, setVipSeatsByBus] = useState<Record<string, string[]>>({})

  // Camera Dive & Interactive Look-Around states
  const [isDiving, setIsDiving] = useState(false)
  const [azimuthDeg, setAzimuthDeg] = useState(0)
  const [resetSignal, setResetSignal] = useState(0)
  const [gyroOffset, setGyroOffset] = useState<{ yaw: number; pitch: number } | null>(null)
  const [mobilePovOpen, setMobilePovOpen] = useState(false)
  const [fullscreenOpen, setFullscreenOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [gyroEnabled, setGyroEnabled] = useState(false)

  const diveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hasUserInteractedRef = useRef(false)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const selectedSeat: SeatNode = useMemo(() => {
    return (
      deck.seats.find((s) => s.id === selectedSeatId) ||
      deck.seats.find((s) => s.id === activeBus?.defaultSeatId) ||
      deck.seats[0]
    )
  }, [deck.seats, selectedSeatId, activeBus?.defaultSeatId])

  const activeSeatIndex = useMemo(
    () => deck.seats.findIndex((s) => s.id === selectedSeat?.id),
    [deck.seats, selectedSeat?.id]
  )

  const activeVipSeats = vipSeatsByBus[activeBus.slug] || []

  const activePovImage = useMemo(() => {
    if (!selectedSeat) return activeBus.povImages.middle
    return activeBus.povImages[selectedSeat.zone] || activeBus.povImages.middle
  }, [activeBus.povImages, selectedSeat])

  // Sync selected seat cleanly when switching bus fleet tabs
  const handleSelectBus = useCallback(
    (slug: string) => {
      const targetBus = buses.find((b) => b.slug === slug)
      if (!targetBus) return
      hasUserInteractedRef.current = true
      setActiveBusSlug(slug)
      const nextDeck = generateBusDeckLayout(targetBus.layoutPreset)
      const defaultSeat =
        nextDeck.seats.find((s) => s.id === targetBus.defaultSeatId)?.id || nextDeck.seats[0].id
      setSelectedSeatId(defaultSeat)
    },
    [buses]
  )

  // Trigger Seat-to-POV Camera Dive / Optical Zoom Transition
  const handleSeatClick = useCallback(
    (seat: SeatNode, openMobileDrawer = false) => {
      hasUserInteractedRef.current = true
      if (vipMarkingMode) {
        setVipSeatsByBus((prev) => {
          const current = prev[activeBus.slug] || []
          const exists = current.includes(seat.id)
          return {
            ...prev,
            [activeBus.slug]: exists
              ? current.filter((id) => id !== seat.id)
              : [...current, seat.id],
          }
        })
        return
      }

      setSelectedSeatId(seat.id)
      setIsDiving(true)

      if (diveTimerRef.current) clearTimeout(diveTimerRef.current)
      diveTimerRef.current = setTimeout(
        () => setIsDiving(false),
        prefersReducedMotion ? 180 : 620
      )

      if (openMobileDrawer && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setMobilePovOpen(true)
      }
    },
    [vipMarkingMode, activeBus.slug, prefersReducedMotion]
  )

  const handleStepSeat = useCallback(
    (delta: number) => {
      if (deck.seats.length === 0) return
      hasUserInteractedRef.current = true
      const nextIndex = (activeSeatIndex + delta + deck.seats.length) % deck.seats.length
      const nextSeat = deck.seats[nextIndex]
      if (nextSeat) {
        setSelectedSeatId(nextSeat.id)
        setIsDiving(true)
        if (diveTimerRef.current) clearTimeout(diveTimerRef.current)
        diveTimerRef.current = setTimeout(
          () => setIsDiving(false),
          prefersReducedMotion ? 180 : 520
        )
      }
    },
    [activeSeatIndex, deck.seats, prefersReducedMotion]
  )

  // Keep shareable URL query synchronized ONLY after user interacts (keeps initial "/" clean!)
  useEffect(() => {
    if (typeof window === 'undefined' || !selectedSeat || !hasUserInteractedRef.current) return
    const url = new URL(window.location.href)
    url.searchParams.set('bus', activeBus.slug)
    url.searchParams.set('seat', selectedSeat.id)
    url.searchParams.set('lighting', lightingMode)
    window.history.replaceState({}, '', url.toString())
  }, [activeBus.slug, selectedSeat, lightingMode])

  // Escape key closes mobile POV sheet or fullscreen dialog
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFullscreenOpen(false)
        setMobilePovOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Optional Mobile Gyroscope Listener (strictly user opt-in)
  useEffect(() => {
    if (!gyroEnabled || prefersReducedMotion) return
    const onOrientation = (e: DeviceOrientationEvent) => {
      const gamma = typeof e.gamma === 'number' ? Math.max(-35, Math.min(35, e.gamma)) : 0
      const beta = typeof e.beta === 'number' ? Math.max(20, Math.min(80, e.beta)) - 50 : 0
      setGyroOffset({
        yaw: (-gamma * Math.PI) / 180,
        pitch: (-beta * Math.PI) / 280,
      })
    }
    window.addEventListener('deviceorientation', onOrientation)
    return () => window.removeEventListener('deviceorientation', onOrientation)
  }, [gyroEnabled, prefersReducedMotion])

  const handleToggleGyro = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false)
      setGyroOffset(null)
      return
    }
    if (typeof window === 'undefined') return
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>
    }
    if (typeof devOrient?.requestPermission === 'function') {
      try {
        const permission = await devOrient.requestPermission()
        if (permission === 'granted') {
          setGyroEnabled(true)
        }
      } catch {
        // User declined gyroscope permission; touch drag remains available
      }
    } else {
      setGyroEnabled(true)
    }
  }

  // Accessible keyboard arrow navigation for Fleet Tablist
  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % buses.length
    if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + buses.length) % buses.length
    if (e.key === 'Home') nextIdx = 0
    if (e.key === 'End') nextIdx = buses.length - 1
    if (nextIdx !== null) {
      e.preventDefault()
      handleSelectBus(buses[nextIdx].slug)
      tabRefs.current[nextIdx]?.focus()
    }
  }

  const shareUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || 'https://fajartransport.com'
    return `${origin}/jenis-bus/${activeBus.slug}?seat=${selectedSeat?.id || '3A'}&lighting=${lightingMode}`
  }, [activeBus.slug, selectedSeat?.id, lightingMode])

  const waBusHref = buildFleetPovWaUrl({
    phone: settings.whatsappNumber,
    busName: activeBus.name,
    seatConfigLabel: activeBus.seatConfigLabel,
    seatId: selectedSeat?.id || '3A',
    vipSeats: activeVipSeats,
    customIntro: activeBus.whatsappIntro,
  })

  const waShareHref = buildSharePovToGroupWaUrl({
    busName: activeBus.name,
    seatConfigLabel: activeBus.seatConfigLabel,
    seatId: selectedSeat?.id || '3A',
    shareUrl,
  })

  const handleCopyDeepLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    } catch {
      // Fallback ignored
    }
  }

  const prevSeat =
    deck.seats[(activeSeatIndex - 1 + deck.seats.length) % deck.seats.length] || selectedSeat
  const nextSeat = deck.seats[(activeSeatIndex + 1) % deck.seats.length] || selectedSeat

  // Group rows cleanly for rendering the architectural deck blueprint
  const regularRows = useMemo(() => {
    const map = new Map<number, { left: SeatNode[]; right: SeatNode[] }>()
    for (let r = 1; r <= deck.totalRows - 1; r++) {
      map.set(r, { left: [], right: [] })
    }
    for (const s of deck.seats) {
      if (s.bank === 'left' || s.bank === 'right') {
        const entry = map.get(s.row)
        if (entry) entry[s.bank].push(s)
      }
    }
    return Array.from(map.entries())
  }, [deck])

  const rearBenchSeats = useMemo(
    () => deck.seats.filter((s) => s.bank === 'rear'),
    [deck.seats]
  )
  const guideSeat = useMemo(() => deck.seats.find((s) => s.bank === 'guide'), [deck.seats])

  // Reusable POV Viewport Stage — Clean, Client-Friendly HUD with Dual Engine (Foto 360° Box + 3D Kabin)
  const renderPovStage = (compactHeightClass: string) => (
    <div className="flex flex-col overflow-hidden rounded-[24px] border border-[#DCE4F2] bg-white shadow-card">
      {/* Interactive 3D Photo Box / 3D Kabin Viewport */}
      <div
        role="region"
        aria-label={`Sudut pandang penumpang dari Kursi ${selectedSeat.id}`}
        className={`relative w-full select-none overflow-hidden bg-[#071A4B] ${compactHeightClass}`}
      >
        {viewMode === 'photo' ? (
          <BusCabin360PhotoViewport
            imageUrl={activePovImage}
            seat={selectedSeat}
            totalRows={deck.totalRows}
            hasDistinctZones={
              activeBus.povImages.front !== activeBus.povImages.middle ||
              activeBus.povImages.middle !== activeBus.povImages.rear
            }
            lightingMode={lightingMode}
            prefersReducedMotion={Boolean(prefersReducedMotion)}
            resetSignal={resetSignal}
            gyroOffset={gyroEnabled ? gyroOffset : null}
            onAzimuthChange={setAzimuthDeg}
            onModeDetected={setIsTrue360Photo}
            onDiveStateChange={setIsDiving}
          />
        ) : (
          <BusCabin3DViewport
            deck={deck}
            busName={activeBus.name}
            seatConfigLabel={activeBus.seatConfigLabel}
            selectedSeat={selectedSeat}
            lightingMode={lightingMode}
            vipSeats={activeVipSeats}
            prefersReducedMotion={Boolean(prefersReducedMotion)}
            resetSignal={resetSignal}
            gyroOffset={gyroEnabled ? gyroOffset : null}
            onAzimuthChange={setAzimuthDeg}
            onFlightStateChange={setIsDiving}
          />
        )}

        {/* Subtle Top/Bottom Scrim so HUD stays effortless to read without cluttering the cabin */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#071A4B]/65 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#071A4B]/75 via-[#071A4B]/20 to-transparent"
        />

        {/* STREAMLINED TOP HUD BAR — Clean, calm, client-friendly */}
        <div className="absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#071A4B]/75 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
            <span
              className="inline-block h-2 w-2 rounded-full bg-[#F57C00]"
              aria-hidden="true"
            />
            <span className="tabular-seat">
              Kursi {selectedSeat.id} · {selectedSeat.positionLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Dual Engine Switcher: Foto 360° (Default Realistic!) | 3D Kabin (Interactive Flight!) */}
            <div className="inline-flex items-center rounded-full border border-white/20 bg-[#071A4B]/75 p-0.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                aria-pressed={viewMode === 'photo'}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === 'photo'
                    ? 'bg-[#F57C00] text-white'
                    : 'text-[#CBD8EE] hover:text-white'
                }`}
              >
                <ImageIcon className="h-3 w-3" aria-hidden="true" />
                <span>{isTrue360Photo ? 'Foto 360°' : 'Realistis'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                aria-pressed={viewMode === '3d'}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === '3d' ? 'bg-[#003399] text-white' : 'text-[#CBD8EE] hover:text-white'
                }`}
              >
                <Box className="h-3 w-3" aria-hidden="true" />
                <span>3D Kabin</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                hasUserInteractedRef.current = true
                setLightingMode((m) => (m === 'day' ? 'night' : 'day'))
              }}
              aria-pressed={lightingMode === 'night'}
              aria-label={lightingMode === 'day' ? 'Ubah ke suasana malam' : 'Ubah ke suasana siang'}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#071A4B]/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#071A4B]"
            >
              {lightingMode === 'day' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#FFB86C]" aria-hidden="true" />
                  <span className="hidden sm:inline">Siang</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#FFB86C]" aria-hidden="true" />
                  <span className="hidden sm:inline">Malam</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleGyro}
              aria-pressed={gyroEnabled}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors sm:hidden ${
                gyroEnabled
                  ? 'border-[#F57C00] bg-[#F57C00] text-white'
                  : 'border-white/20 bg-[#071A4B]/75 text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gyro</span>
            </button>

            {Math.abs(azimuthDeg) > 6 ? (
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                aria-label="Reset sudut pandang kamera"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#071A4B]/75 text-white backdrop-blur-md hover:bg-[#071A4B]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}

            {!fullscreenOpen ? (
              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                aria-label="Perbesar layar POV kabin"
                className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#071A4B]/75 text-white backdrop-blur-md hover:bg-[#071A4B] lg:inline-flex"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Camera Transition Indicator */}
        <AnimatePresence>
          {isDiving ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none absolute top-14 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#F57C00]/45 bg-[#071A4B]/80 px-3.5 py-1 text-[11px] font-bold text-[#FFB86C] backdrop-blur-md"
            >
              Menuju Kursi {selectedSeat.id}…
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* BOTTOM NAVIGATION DOCK INSIDE VIEWPORT */}
        <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between gap-2 sm:inset-x-4 sm:bottom-4">
          <button
            type="button"
            onClick={() => handleStepSeat(-1)}
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#071A4B]/80 px-3 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-[#003399]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-seat">Kursi {prevSeat.id}</span>
          </button>

          <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-[#071A4B]/70 px-3.5 py-1.5 text-[11px] font-medium text-[#E2E8F0] backdrop-blur-md sm:inline-flex">
            <Compass className="h-3.5 w-3.5 text-[#F57C00]" aria-hidden="true" />
            <span>
              {viewMode === '3d' || isTrue360Photo
                ? 'Geser 360° melihat sekeliling kabin'
                : 'Geser layar untuk melihat sekitar'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleStepSeat(1)}
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#071A4B]/80 px-3 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-[#003399]"
          >
            <span className="tabular-seat">Kursi {nextSeat.id}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Seat Telemetry + Conversion Strip below POV Viewport (Full-Width Breathable Layout) */}
      <div className="border-t border-[#DCE4F2] bg-white p-4 sm:p-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tabular-seat rounded-lg bg-[#FFF4E8] px-2.5 py-1 text-xs font-extrabold text-[#D96B00]">
                Kursi {selectedSeat.id}
              </span>
              <h3 className="text-base font-bold text-[#0B1B3D]">
                {selectedSeat.positionLabel} · {activeBus.name}
              </h3>
            </div>
            {viewMode === 'photo' && !activeBus.hasCustomPov && activeBus.seatConfigLabel === '2-3' ? (
              <span className="rounded-md bg-[#F5F8FC] px-2 py-0.5 text-[11px] font-medium text-[#7C8CA8]">
                Ilustrasi kabin · foto asli 2-3 dapat diunggah via CMS
              </span>
            ) : null}
          </div>

          <p className="text-xs leading-relaxed text-[#475878] sm:text-sm">
            {selectedSeat.cabinNote}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {selectedSeat.comfortTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#DCE4F2] bg-[#F5F8FC] px-2.5 py-1 text-[11px] font-semibold text-[#0B1B3D]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EAF0FA] pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyDeepLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-xs font-bold text-[#0B1B3D] transition-colors hover:border-[#0F48C4] hover:text-[#003399]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#128C46]" aria-hidden="true" />
                    <span>Link Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Link</span>
                  </>
                )}
              </button>

              <a
                href={waShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#071A4B]/20 bg-white px-3.5 py-2.5 text-xs font-bold text-[#071A4B] transition-colors hover:border-[#003399] hover:bg-[#EDF3FF]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
                <span>Share ke Grup WA</span>
              </a>
            </div>

            <a
              href={waBusHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#128C46] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0D7037] sm:text-sm"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Tanya Harga Bus Ini di WA</span>
            </a>
          </div>
        </div>

        {activeVipSeats.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE4F2] bg-[#EDF3FF] px-3.5 py-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#071A4B]">
              <Star className="h-3.5 w-3.5 fill-[#F57C00] text-[#F57C00]" aria-hidden="true" />
              <span>
                Kursi Panitia / VIP ditandai ({activeVipSeats.length}):{' '}
                <strong className="tabular-seat text-[#003399]">
                  {activeVipSeats.join(', ')}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setVipSeatsByBus((prev) => ({ ...prev, [activeBus.slug]: [] }))}
              className="font-bold text-[#003399] underline-offset-2 hover:underline"
            >
              Hapus Tanda
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )

  return (
    <section id="armada" className={`bg-white ${compactHeader ? 'py-6 sm:py-8' : 'py-14 sm:py-20'}`}>
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        {/* Screen-reader polite announcement when seat changes */}
        <div aria-live="polite" className="visually-hidden">
          Menampilkan POV {activeBus.name}, Kursi {selectedSeat.id}, {selectedSeat.positionLabel},{' '}
          {selectedSeat.zoneLabel}.
        </div>

        {/* Single Tight Toolbar — puts Seat Map + Live POV Stage immediately ABOVE THE FOLD! */}
        <div className="flex flex-col gap-4 border-b border-[#DCE4F2] pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-[#071A4B] sm:text-[32px] sm:leading-tight">
              Jenis Bus &{' '}
              <span className="font-editorial font-normal italic text-[#003399]">
                Studio POV Kursi
              </span>
            </h1>
            <p className="mt-1 text-sm text-[#475878]">
              {activeBus.tagline}
            </p>
          </div>

          {/* Single-row horizontally scrollable on mobile, 100% unclipped on desktop */}
          <div
            role="tablist"
            aria-label="Pilihan Jenis Armada Bus Fajar Transport"
            className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] p-1"
          >
            {buses.map((bus, index) => {
              const isSelected = bus.slug === activeBus.slug
              return (
                <button
                  key={bus.slug}
                  ref={(el) => {
                    tabRefs.current[index] = el
                  }}
                  type="button"
                  role="tab"
                  id={`fleet-tab-${bus.slug}`}
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleSelectBus(bus.slug)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`fajar-tab shrink-0 rounded-lg px-3.5 py-2 text-[13px] font-bold transition-colors ${
                    isSelected
                      ? 'bg-[#003399] text-white shadow-sm'
                      : 'text-[#0B1B3D] hover:bg-white hover:text-[#003399]'
                  }`}
                >
                  <span>{bus.name}</span>
                  <span
                    className={`ml-1.5 rounded px-1.5 py-0.5 text-[11px] font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#EAF0FA] text-[#475878]'
                    }`}
                  >
                    {bus.seatConfigLabel}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Clean Inline Specification Ledger — Replaces Jagged Right-Aligned Pill Salad! */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#EAF0FA] pb-4 text-xs text-[#475878]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-[#071A4B]">
            <span className="tabular-seat font-extrabold text-[#003399]">
              {activeBus.seatCount} Seat AC ({activeBus.seatConfigLabel})
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="tabular-seat">Legroom ~{activeBus.legroomCm} cm</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="tabular-seat">Reclining {activeBus.reclineDegree}°</span>
          </div>
          <p className="text-xs font-medium text-[#475878]">
            {activeBus.amenities.join(' · ')}
          </p>
        </div>

        {/* ASYMMETRIC SPLIT WORKSPACE: 38% Interactive Bus Deck | 62% Live Seat POV */}
        <div
          role="tabpanel"
          aria-labelledby={`fleet-tab-${activeBus.slug}`}
          className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(330px,38%)_1fr] lg:items-start"
        >
          {/* LEFT PANEL: Data-Driven Interactive Bus Deck Map */}
          <div className="rounded-[24px] border border-[#DCE4F2] bg-white p-4 shadow-card sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0B1B3D]">
                  Denah Kursi · {activeBus.seatCount} Seat ({activeBus.seatConfigLabel})
                </h3>
                <p className="mt-0.5 text-xs text-[#475878]">
                  {vipMarkingMode
                    ? 'Mode Tandai Aktif: klik kursi untuk menandai Panitia / VIP'
                    : 'Klik kursi mana saja untuk masuk ke sudut pandang penumpang'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobilePovOpen(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FFF4E8] px-2.5 py-1.5 text-xs font-bold text-[#D96B00] lg:hidden"
              >
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buka POV</span>
              </button>
            </div>

            {/* Bus Cabin Architectural Frame with clean outer right gutter for Emergency Exit */}
            <div className="mx-auto mt-4 max-w-[360px] pr-5">
              <div className="relative rounded-[34px] rounded-t-[54px] border-2 border-[#C2D1E8] bg-[#F5F8FC] px-3 pt-4 pb-4">
              {/* Windshield curve accent */}
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-2.5 w-3/4 rounded-full bg-gradient-to-r from-[#DCE4F2] via-[#93B4E8] to-[#DCE4F2]"
              />

              {/* Animated Directional Golden FOV Light-Cone SVG Overlay */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="fajarFovCone" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#F57C00" stopOpacity="0.48" />
                    <stop offset="60%" stopColor="#F57C00" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#F57C00" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <motion.g
                  style={{ originX: 0.5, originY: 1 }}
                  animate={{
                    x: selectedSeat.xPct,
                    y: selectedSeat.yPct,
                    rotate: azimuthDeg,
                  }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.1 }
                      : { duration: 0.22, ease: CAMERA_EASE }
                  }
                >
                  <polygon points="0,0 -22,-34 22,-34" fill="url(#fajarFovCone)" />
                </motion.g>
              </svg>

              {/* Cockpit Row: Entry Door (Left) + Front TV + Steering Wheel / Supir (Right-Hand Drive Indonesia) */}
              <div className="relative z-10 mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-dashed border-[#C2D1E8] pb-3">
                <div className="flex flex-col items-start gap-1">
                  <span className="rounded-md border border-[#DCE4F2] bg-white px-2 py-0.5 text-[10px] font-bold text-[#475878]">
                    Pintu Masuk
                  </span>
                  {guideSeat ? (
                    <SeatButton
                      seat={guideSeat}
                      isSelected={selectedSeat.id === guideSeat.id}
                      isVip={activeVipSeats.includes(guideSeat.id)}
                      compact={deck.rightCols === 3}
                      onClick={() => handleSeatClick(guideSeat, true)}
                    />
                  ) : null}
                </div>

                <div className="flex flex-col items-center">
                  <span className="rounded bg-[#071A4B] px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-white">
                    TV DEPAN
                  </span>
                </div>

                <div className="flex flex-col items-end">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C2D1E8] bg-white text-[#071A4B]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="2.5" />
                      <path d="M12 14.5V21M3.5 10h17" />
                    </svg>
                  </div>
                  <span className="mt-0.5 text-[10px] font-bold text-[#475878]">Supir</span>
                </div>
              </div>

              {/* Cabin Seat Rows */}
              <div className="relative z-10 space-y-1.5">
                {regularRows.map(([rowNum, banks]) => {
                  const hasCenterTv = deck.tvMarkersAtRows.includes(rowNum) && rowNum > 1
                  const isEmergencyRow = rowNum === deck.emergencyExitRow

                  return (
                    <div key={rowNum} className="relative flex items-center justify-between gap-1.5">
                      {/* Left Bank (2 seats) */}
                      <div className="flex items-center gap-1.5">
                        {banks.left.length > 0 ? (
                          banks.left.map((seat) => (
                            <SeatButton
                              key={seat.id}
                              seat={seat}
                              isSelected={selectedSeat.id === seat.id}
                              isVip={activeVipSeats.includes(seat.id)}
                              compact={deck.rightCols === 3}
                              onClick={() => handleSeatClick(seat, true)}
                            />
                          ))
                        ) : (
                          <div className="flex h-8 w-[68px] items-center justify-center rounded-lg border border-dashed border-[#C2D1E8] bg-white/50 text-[9px] font-semibold text-[#7C8CA8]">
                            Tangga / Pintu
                          </div>
                        )}
                      </div>

                      {/* Center Aisle + Optional Overhead TV Marker */}
                      <div className="flex min-w-[26px] flex-col items-center justify-center">
                        {hasCenterTv ? (
                          <span className="rounded bg-[#071A4B] px-1.5 py-0.5 text-[8px] font-extrabold text-white">
                            TV
                          </span>
                        ) : (
                          <span className="tabular-seat text-[9px] font-semibold text-[#94A3B8]">
                            {rowNum}
                          </span>
                        )}
                      </div>

                      {/* Right Bank (2 or 3 seats) */}
                      <div className="flex items-center gap-1.5">
                        {banks.right.map((seat) => (
                          <SeatButton
                            key={seat.id}
                            seat={seat}
                            isSelected={selectedSeat.id === seat.id}
                            isVip={activeVipSeats.includes(seat.id)}
                            compact={deck.rightCols === 3}
                            onClick={() => handleSeatClick(seat, true)}
                          />
                        ))}
                      </div>

                      {/* Safety Crimson (<2% Accent) Emergency Exit Notch — mounted OUTSIDE right cabin wall so ZERO seats are ever blocked! */}
                      {isEmergencyRow ? (
                        <div
                          aria-hidden="true"
                          title="Pintu Darurat (Emergency Exit)"
                          className="pointer-events-none absolute -right-[30px] top-1/2 flex -translate-y-1/2 flex-col items-center justify-center rounded-r-lg border border-l-2 border-[#D92D20] bg-[#FEF2F2] px-1 py-1.5 text-[#D92D20] shadow-xs"
                        >
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                          <span className="mt-0.5 text-[7px] font-extrabold leading-none tracking-tighter [writing-mode:vertical-rl]">
                            DARURAT
                          </span>
                        </div>
                      ) : null}
                    </div>
                  )
                })}

                {/* Rear Bench Row (5 or 6 seats full-width) */}
                <div className="mt-2.5 border-t border-dashed border-[#C2D1E8] pt-2.5">
                  <div
                    className={`grid gap-1 ${
                      rearBenchSeats.length === 6 ? 'grid-cols-6' : 'grid-cols-5'
                    }`}
                  >
                    {rearBenchSeats.map((seat) => (
                      <SeatButton
                        key={seat.id}
                        seat={seat}
                        isSelected={selectedSeat.id === seat.id}
                        isVip={activeVipSeats.includes(seat.id)}
                        compact={rearBenchSeats.length === 6}
                        fullWidth
                        onClick={() => handleSeatClick(seat, true)}
                      />
                    ))}
                  </div>
                </div>
              </div>
              </div>
            </div>

            {/* Map Legend & VIP Panitia Mode Toggle */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAF0FA] pt-3.5 text-[11px]">
              <div className="flex flex-wrap items-center gap-3 text-[#475878]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span className="h-3 w-3 rounded bg-[#F57C00]" aria-hidden="true" />
                  POV Aktif
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span
                    className="h-3 w-3 rounded border border-[#C8D6EC] bg-[#EAF0FA]"
                    aria-hidden="true"
                  />
                  Tersedia
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span className="h-3 w-3 rounded bg-[#071A4B]" aria-hidden="true" />
                  VIP / Panitia
                </span>
              </div>

              <button
                type="button"
                onClick={() => setVipMarkingMode((v) => !v)}
                aria-pressed={vipMarkingMode}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  vipMarkingMode
                    ? 'border-[#071A4B] bg-[#071A4B] text-white'
                    : 'border-[#DCE4F2] bg-[#F5F8FC] text-[#0B1B3D] hover:border-[#003399]'
                }`}
              >
                <Star
                  className={`h-3 w-3 ${
                    vipMarkingMode ? 'fill-[#F57C00] text-[#F57C00]' : 'text-[#F57C00]'
                  }`}
                  aria-hidden="true"
                />
                <span>{vipMarkingMode ? 'Selesai Tandai VIP' : 'Tandai Kursi VIP'}</span>
              </button>
            </div>
          </div>

          {/* RIGHT PANEL: Live First-Person Seat POV Stage (Desktop & Inline Tablet Preview) */}
          <div className="lg:sticky lg:top-[92px]">
            {renderPovStage('h-[320px] sm:h-[420px] lg:h-[490px]')}
          </div>
        </div>
      </div>

      {/* MOBILE FULL-SCREEN CAMERA-DIVE SHEET (triggers automatically on seat tap < 1024px) */}
      <AnimatePresence>
        {mobilePovOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`POV Penumpang Kursi ${selectedSeat.id}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 20 }}
            transition={{ duration: 0.36, ease: CAMERA_EASE }}
            className="fixed inset-0 z-50 flex flex-col bg-[#071A4B]/90 p-3 backdrop-blur-md lg:hidden"
          >
            <div className="mb-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMobilePovOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Denah</span>
              </button>
              <span className="tabular-seat text-xs font-bold text-[#FFB86C]">
                {activeBus.name} · Kursi {selectedSeat.id}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto">{renderPovStage('h-[320px]')}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* DESKTOP FULLSCREEN POV LIGHTBOX */}
      <AnimatePresence>
        {fullscreenOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Tampilan Penuh POV Kursi ${selectedSeat.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 hidden items-center justify-center bg-[#071A4B]/88 p-6 backdrop-blur-md lg:flex"
          >
            <div className="relative w-full max-w-6xl">
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                aria-label="Tutup tampilan penuh"
                className="absolute -top-12 right-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Tutup (Esc)</span>
              </button>
              {renderPovStage('h-[68vh] min-h-[460px]')}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}

interface SeatButtonProps {
  seat: SeatNode
  isSelected: boolean
  isVip: boolean
  compact?: boolean
  fullWidth?: boolean
  onClick: () => void
}

function SeatButton({ seat, isSelected, isVip, compact, fullWidth, onClick }: SeatButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`Kursi ${seat.id}, ${seat.positionLabel}, ${seat.zoneLabel}${
        isVip ? ', ditandai VIP Panitia' : ''
      }`}
      className={`tabular-seat relative flex items-center justify-center rounded-lg text-[11px] font-extrabold transition-all ${
        fullWidth ? 'h-8 w-full' : compact ? 'h-8 w-8' : 'h-8 w-9'
      } ${
        isSelected
          ? 'z-20 scale-[1.08] border-2 border-[#D96B00] bg-[#F57C00] text-white shadow-seat-active'
          : isVip
            ? 'border-2 border-[#003399] bg-[#071A4B] text-white hover:bg-[#003399]'
            : 'border border-[#C8D6EC] bg-[#EAF0FA] text-[#0B1B3D] hover:-translate-y-0.5 hover:border-[#0F48C4] hover:bg-white hover:text-[#003399]'
      }`}
    >
      {isSelected ? (
        <span
          aria-hidden="true"
          className="seat-pulse-ring pointer-events-none absolute inset-0 rounded-lg border-2 border-[#F57C00]"
        />
      ) : null}
      <span>{seat.id}</span>
      {isVip ? (
        <Star
          aria-hidden="true"
          className="absolute -top-1.5 -right-1.5 h-3 w-3 fill-[#F57C00] text-[#F57C00]"
        />
      ) : null}
    </button>
  )
}
