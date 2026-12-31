import type { LayoutPreset } from '@/seed/defaultData'

export type SeatZone = 'front' | 'middle' | 'rear'

export interface SeatPOVOptics {
  /** Horizontal focal offset in % (-18 = far left window, 0 = aisle center, +18 = far right window) */
  panX: number
  /** Vertical eye-height offset in % (-8 = slightly higher view looking forward, +8 = closer down into row) */
  panY: number
  /** Camera zoom factor simulating depth down the bus cabin (front rows zoom closer to windshield/TV) */
  zoom: number
  /** Subtle 3D perspective yaw in degrees */
  yawDeg: number
  /** FOV cone rotation angle in degrees on the 2D top-down deck map */
  fovConeAngleDeg: number
}

export interface SeatNode {
  id: string
  row: number
  colLabel: string
  positionLabel: string
  isWindow: boolean
  isAisle: boolean
  isRearBench: boolean
  zone: SeatZone
  zoneLabel: string
  /** Grid placement inside the deck map */
  bank: 'left' | 'right' | 'rear' | 'guide'
  /** Normalized coordinates (0–100) inside the top-down bus deck for SVG FOV cone & dive anchor */
  xPct: number
  yPct: number
  optics: SeatPOVOptics
  comfortTags: string[]
  tvSightline: string
  cabinNote: string
}

export interface BusDeckLayout {
  preset: LayoutPreset
  leftCols: number
  rightCols: number
  totalRows: number
  rearSeatsCount: number
  hasGuideSeat: boolean
  emergencyExitRow: number
  tvMarkersAtRows: number[]
  seats: SeatNode[]
}

function computeZone(row: number, totalRows: number): { zone: SeatZone; zoneLabel: string } {
  const ratio = row / totalRows
  if (ratio <= 0.36) return { zone: 'front', zoneLabel: 'Zona Depan' }
  if (ratio <= 0.72) return { zone: 'middle', zoneLabel: 'Zona Tengah' }
  return { zone: 'rear', zoneLabel: 'Zona Belakang' }
}

function buildSeatOptics(
  row: number,
  totalRows: number,
  lateralNorm: number // -1 (far left window) .. 0 (center aisle) .. +1 (far right window)
): SeatPOVOptics {
  const depthProgress = (row - 1) / Math.max(totalRows - 1, 1) // 0 at row 1, 1 at rear row
  // Front rows sit closer to front TV & windshield -> higher zoom into the forward cabin; rear rows see wider sweep
  const zoom = Number((1.44 - depthProgress * 0.34).toFixed(2))
  // Pan toward left or right window according to seat column
  const panX = Number((lateralNorm * 14).toFixed(1))
  // Slight vertical elevation shift for rear rows
  const panY = Number((-3 + depthProgress * 7).toFixed(1))
  // Subtle perspective yaw toward aisle/window
  const yawDeg = Number((lateralNorm * -4.5).toFixed(1))
  // Slight natural inward gaze angle on the 2D deck map toward the front TV
  const fovConeAngleDeg = Number((lateralNorm * -10).toFixed(1))

  return { panX, panY, zoom, yawDeg, fovConeAngleDeg }
}

function buildComfortMeta(
  row: number,
  totalRows: number,
  isWindow: boolean,
  isRearBench: boolean,
  zone: SeatZone,
  emergencyExitRow: number
): { comfortTags: string[]; tvSightline: string; cabinNote: string } {
  const tags: string[] = []
  if (zone === 'front') {
    tags.push('Minim Guncangan', 'Akses Pintu Cepat')
  } else if (zone === 'middle') {
    tags.push('Keseimbangan Suspensi Terbaik', 'Suhu AC Paling Stabil')
  } else {
    tags.push('Pandangan Kabin Luas', 'Cocok Rombongan Ramai')
  }

  if (isWindow) {
    tags.push('Pemandangan Jendela Penuh')
  } else if (!isRearBench) {
    tags.push('Akses Lorong Mudah')
  }

  if (Math.abs(row - emergencyExitRow) <= 1) {
    tags.push('Dekat Pintu Darurat')
  }

  const tvSightline =
    zone === 'front'
      ? 'Sangat Jelas ke TV LCD Depan'
      : zone === 'middle'
        ? 'Jelas ke TV Tengah & Depan'
        : 'Terlihat Jelas ke TV Tengah'

  const cabinNote = isRearBench
    ? 'Baris paling belakang menyatu penuh dengan pandangan lurus menyusuri lorong kabin dan sirkulasi AC belakang.'
    : isWindow
      ? 'Kursi sisi jendela panorama dengan tirai lipat, sandaran reclining ergonomis, dan kisi AC individu di atas kepala.'
      : 'Kursi sisi lorong dengan akses berdiri/bergerak paling leluasa serta sudut pandang langsung ke layar TV.'

  return { comfortTags: tags.slice(0, 3), tvSightline, cabinNote }
}

export function generateBusDeckLayout(preset: LayoutPreset): BusDeckLayout {
  const seats: SeatNode[] = []

  if (preset === 'big-45-2-2') {
    // Real Fajar Transport Big Bus 45 Seats AC:
    // Left bank (door side): 9 rows x 2 (rows 3..11 — gap at front rows 1-2 for entry door & stairs) OR
    // Right bank (driver side): 11 rows x 2 (rows 1..11) + Rear row: 5 seats across = 18 + 22 + 5 = 45 seats!
    const totalRows = 12 // rows 1..11 + row 12 rear bench
    const emergencyExitRow = 7

    for (let row = 1; row <= 11; row++) {
      const yPct = 17 + ((row - 1) / 11) * 70
      const { zone, zoneLabel } = computeZone(row, totalRows)

      // Left bank (Entry door side — starts at row 3 in real 45-seat diagram so front entry is clear; 9 rows x 2 = 18)
      if (row >= 3) {
        const leftCols: Array<{ label: string; xPct: number; lateral: number; isWindow: boolean }> = [
          { label: 'A', xPct: 16, lateral: -1, isWindow: true },
          { label: 'B', xPct: 33, lateral: -0.45, isWindow: false },
        ]
        for (const col of leftCols) {
          const meta = buildComfortMeta(row, totalRows, col.isWindow, false, zone, emergencyExitRow)
          seats.push({
            id: `${row}${col.label}`,
            row,
            colLabel: col.label,
            positionLabel: col.isWindow ? 'Jendela Kiri' : 'Lorong Kiri',
            isWindow: col.isWindow,
            isAisle: !col.isWindow,
            isRearBench: false,
            zone,
            zoneLabel,
            bank: 'left',
            xPct: col.xPct,
            yPct,
            optics: buildSeatOptics(row, totalRows, col.lateral),
            ...meta,
          })
        }
      }

      // Right bank (Driver side — 11 rows x 2 = 22 seats)
      const rightCols: Array<{ label: string; xPct: number; lateral: number; isWindow: boolean }> = [
        { label: 'C', xPct: 67, lateral: 0.45, isWindow: false },
        { label: 'D', xPct: 84, lateral: 1, isWindow: true },
      ]
      for (const col of rightCols) {
        const meta = buildComfortMeta(row, totalRows, col.isWindow, false, zone, emergencyExitRow)
        seats.push({
          id: `${row}${col.label}`,
          row,
          colLabel: col.label,
          positionLabel: col.isWindow ? 'Jendela Kanan' : 'Lorong Kanan',
          isWindow: col.isWindow,
          isAisle: !col.isWindow,
          isRearBench: false,
          zone,
          zoneLabel,
          bank: 'right',
          xPct: col.xPct,
          yPct,
          optics: buildSeatOptics(row, totalRows, col.lateral),
          ...meta,
        })
      }
    }

    // Row 12: Rear 5 seats across (12A..12E) -> 18 + 22 + 5 = 45 seats exact!
    const rearLabels = ['A', 'B', 'C', 'D', 'E']
    rearLabels.forEach((label, idx) => {
      const xPct = 15 + idx * 17.5
      const lateral = -1 + idx * 0.5
      const isWindow = idx === 0 || idx === rearLabels.length - 1
      const meta = buildComfortMeta(12, totalRows, isWindow, true, 'rear', emergencyExitRow)
      seats.push({
        id: `12${label}`,
        row: 12,
        colLabel: label,
        positionLabel:
          idx === 0
            ? 'Belakang Jendela Kiri'
            : idx === 4
              ? 'Belakang Jendela Kanan'
              : 'Baris Belakang Tengah',
        isWindow,
        isAisle: idx === 2,
        isRearBench: true,
        zone: 'rear',
        zoneLabel: 'Zona Belakang',
        bank: 'rear',
        xPct,
        yPct: 91,
        optics: buildSeatOptics(12, totalRows, lateral),
        ...meta,
      })
    })

    return {
      preset,
      leftCols: 2,
      rightCols: 2,
      totalRows,
      rearSeatsCount: 5,
      hasGuideSeat: false,
      emergencyExitRow,
      tvMarkersAtRows: [1, 6],
      seats,
    }
  }

  if (preset === 'big-60-2-3') {
    // Real Fajar Transport Big Bus 60 Seats AC (2-3 layout):
    // Left bank (door side): 10 rows x 2 (rows 2..11 = 20 seats)
    // Right bank (driver side): 11 rows x 3 (rows 1..11 = 33 seats)
    // Rear bench: 6 seats (12A..12F = 6 seats) + 1 front guide seat (TL) = 60 seats exact!
    const totalRows = 12
    const emergencyExitRow = 7

    // Front Tour Leader / Guide Seat (1 seat)
    seats.push({
      id: 'TL',
      row: 0,
      colLabel: 'TL',
      positionLabel: 'Kursi Tour Leader / Panitia Depan',
      isWindow: true,
      isAisle: true,
      isRearBench: false,
      zone: 'front',
      zoneLabel: 'Zona Depan',
      bank: 'guide',
      xPct: 24,
      yPct: 12,
      optics: { panX: -6, panY: -4, zoom: 1.48, yawDeg: 2, fovConeAngleDeg: 0 },
      comfortTags: ['Khusus Panitia / Guide', 'Dekat Mikrofon & Pintu', 'Pandangan Depan Penuh'],
      tvSightline: 'Tepat di Depan Kabin & Mikrofon Karaoke',
      cabinNote:
        'Posisi paling strategis untuk koordinator tur, guru pendamping, atau tour leader mengatur rombongan.',
    })

    for (let row = 1; row <= 11; row++) {
      const yPct = 18 + ((row - 1) / 11) * 69
      const { zone, zoneLabel } = computeZone(row, totalRows)

      // Left bank: 10 rows x 2 (rows 2..11 = 20 seats)
      if (row >= 2) {
        const leftCols = [
          { label: 'A', xPct: 13, lateral: -1, isWindow: true },
          { label: 'B', xPct: 27, lateral: -0.5, isWindow: false },
        ]
        for (const col of leftCols) {
          const meta = buildComfortMeta(row, totalRows, col.isWindow, false, zone, emergencyExitRow)
          seats.push({
            id: `${row}${col.label}`,
            row,
            colLabel: col.label,
            positionLabel: col.isWindow ? 'Jendela Kiri' : 'Lorong Kiri',
            isWindow: col.isWindow,
            isAisle: !col.isWindow,
            isRearBench: false,
            zone,
            zoneLabel,
            bank: 'left',
            xPct: col.xPct,
            yPct,
            optics: buildSeatOptics(row, totalRows, col.lateral),
            ...meta,
          })
        }
      }

      // Right bank: 11 rows x 3 (rows 1..11 = 33 seats)
      const rightCols = [
        { label: 'C', xPct: 57, lateral: 0.3, isWindow: false, isAisle: true },
        { label: 'D', xPct: 72, lateral: 0.65, isWindow: false, isAisle: false },
        { label: 'E', xPct: 87, lateral: 1, isWindow: true, isAisle: false },
      ]
      for (const col of rightCols) {
        const meta = buildComfortMeta(row, totalRows, col.isWindow, false, zone, emergencyExitRow)
        seats.push({
          id: `${row}${col.label}`,
          row,
          colLabel: col.label,
          positionLabel: col.isWindow
            ? 'Jendela Kanan'
            : col.isAisle
              ? 'Lorong Kanan'
              : 'Tengah (Baris 3-Seat)',
          isWindow: col.isWindow,
          isAisle: col.isAisle,
          isRearBench: false,
          zone,
          zoneLabel,
          bank: 'right',
          xPct: col.xPct,
          yPct,
          optics: buildSeatOptics(row, totalRows, col.lateral),
          ...meta,
        })
      }
    }

    // Rear bench: 6 seats across (12A..12F) -> 1 + 20 + 33 + 6 = 60 seats exact!
    const rearLabels = ['A', 'B', 'C', 'D', 'E', 'F']
    rearLabels.forEach((label, idx) => {
      const xPct = 12 + idx * 15.2
      const lateral = -1 + (idx / 5) * 2
      const isWindow = idx === 0 || idx === 5
      const meta = buildComfortMeta(12, totalRows, isWindow, true, 'rear', emergencyExitRow)
      seats.push({
        id: `12${label}`,
        row: 12,
        colLabel: label,
        positionLabel:
          idx === 0
            ? 'Belakang Jendela Kiri'
            : idx === 5
              ? 'Belakang Jendela Kanan'
              : 'Baris Belakang Tengah',
        isWindow,
        isAisle: idx === 2 || idx === 3,
        isRearBench: true,
        zone: 'rear',
        zoneLabel: 'Zona Belakang',
        bank: 'rear',
        xPct,
        yPct: 91,
        optics: buildSeatOptics(12, totalRows, lateral),
        ...meta,
      })
    })

    return {
      preset,
      leftCols: 2,
      rightCols: 3,
      totalRows,
      rearSeatsCount: 6,
      hasGuideSeat: true,
      emergencyExitRow,
      tvMarkersAtRows: [1, 6],
      seats,
    }
  }

  // Medium Bus 29 Seats AC (2-2 layout):
  // Left bank: 6 rows x 2 = 12 | Right bank: 6 rows x 2 = 12 | Rear row: 5 seats = 29 seats exact!
  const totalRows = 7
  const emergencyExitRow = 4

  for (let row = 1; row <= 6; row++) {
    const yPct = 21 + ((row - 1) / 6) * 63
    const { zone, zoneLabel } = computeZone(row, totalRows)

    const rowSeats = [
      { label: 'A', xPct: 16, lateral: -1, isWindow: true, bank: 'left' as const },
      { label: 'B', xPct: 33, lateral: -0.45, isWindow: false, bank: 'left' as const },
      { label: 'C', xPct: 67, lateral: 0.45, isWindow: false, bank: 'right' as const },
      { label: 'D', xPct: 84, lateral: 1, isWindow: true, bank: 'right' as const },
    ]
    for (const col of rowSeats) {
      const meta = buildComfortMeta(row, totalRows, col.isWindow, false, zone, emergencyExitRow)
      seats.push({
        id: `${row}${col.label}`,
        row,
        colLabel: col.label,
        positionLabel:
          col.bank === 'left'
            ? col.isWindow
              ? 'Jendela Kiri'
              : 'Lorong Kiri'
            : col.isWindow
              ? 'Jendela Kanan'
              : 'Lorong Kanan',
        isWindow: col.isWindow,
        isAisle: !col.isWindow,
        isRearBench: false,
        zone,
        zoneLabel,
        bank: col.bank,
        xPct: col.xPct,
        yPct,
        optics: buildSeatOptics(row, totalRows, col.lateral),
        ...meta,
      })
    }
  }

  // Rear bench: 5 seats across (7A..7E) -> 12 + 12 + 5 = 29 seats exact!
  const rearLabels = ['A', 'B', 'C', 'D', 'E']
  rearLabels.forEach((label, idx) => {
    const xPct = 15 + idx * 17.5
    const lateral = -1 + idx * 0.5
    const isWindow = idx === 0 || idx === 4
    const meta = buildComfortMeta(7, totalRows, isWindow, true, 'rear', emergencyExitRow)
    seats.push({
      id: `7${label}`,
      row: 7,
      colLabel: label,
      positionLabel:
        idx === 0
          ? 'Belakang Jendela Kiri'
          : idx === 4
            ? 'Belakang Jendela Kanan'
            : 'Baris Belakang Tengah',
      isWindow,
      isAisle: idx === 2,
      isRearBench: true,
      zone: 'rear',
      zoneLabel: 'Zona Belakang',
      bank: 'rear',
      xPct,
      yPct: 89,
      optics: buildSeatOptics(7, totalRows, lateral),
      ...meta,
    })
  })

  return {
    preset,
    leftCols: 2,
    rightCols: 2,
    totalRows,
    rearSeatsCount: 5,
    hasGuideSeat: false,
    emergencyExitRow,
    tvMarkersAtRows: [1],
    seats,
  }
}
