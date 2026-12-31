import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { BusDTO } from '@/seed/defaultData'
import { generateBusDeckLayout } from '@/lib/seatLayouts'

/**
 * Bespoke Architectural Fleet Blueprint Preview Card.
 * Replaces 3x cloned hero photos with true-to-proportion SVG seating schematics
 * so visitors IMMEDIATELY feel the spatial difference between 45 (2-2), 60 (2-3), and 29 (Medium) seats!
 */
export function FleetBlueprintCard({ bus, index }: { bus: BusDTO; index: number }) {
  const deck = generateBusDeckLayout(bus.layoutPreset)
  const isMedium = bus.layoutPreset === 'medium-29-2-2'
  const is60 = bus.layoutPreset === 'big-60-2-3'

  // True proportional SVG frame dimensions: Medium bus visibly shorter & nimbler than Big Bus!
  const svgWidth = isMedium ? 225 : 290
  const svgHeight = 98

  return (
    <article className="group flex flex-col justify-between border-t-2 border-[#071A4B] bg-white pt-6 pb-7 transition-colors hover:border-[#F57C00] lg:px-6 lg:first:pl-0 lg:last:pr-0">
      <div>
        {/* Editorial Oversized Capacity Index */}
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="tabular-seat font-editorial text-5xl leading-none text-[#071A4B] sm:text-[56px]">
              {bus.seatCount}
            </span>
            <div>
              <span className="block text-xs font-extrabold tracking-[0.12em] text-[#003399] uppercase">
                Seat · {bus.seatConfigLabel}
              </span>
              <span className="text-[11px] font-medium text-[#64748B]">
                {bus.category === 'medium-bus' ? 'Medium Bus' : 'Big Bus'}
              </span>
            </div>
          </div>

          <span className="tabular-seat text-xs font-bold text-[#94A3B8]">0{index + 1}</span>
        </div>

        {/* True-to-Proportion Horizontal Architectural Bus Blueprint SVG */}
        <div className="mt-5 flex h-[126px] items-center justify-center rounded-xl border border-[#DCE4F2] bg-[#F8FAFD] px-3 transition-colors group-hover:border-[#003399]/40 group-hover:bg-[#EDF3FF]/40">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            role="img"
            aria-label={`Skema denah ${bus.name} konfigurasi ${bus.seatConfigLabel}`}
            className="h-[92px] w-auto max-w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`miniFov-${bus.slug}`} x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#F57C00" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F57C00" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Bus Exterior Hull — Front curved windshield on LEFT (classic horizontal transport schematic!) */}
            <rect
              x="4"
              y="6"
              width={svgWidth - 8}
              height={svgHeight - 12}
              rx="16"
              fill="#FFFFFF"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            {/* Front curved windshield */}
            <path
              d="M 16 14 Q 8 49 16 84"
              fill="none"
              stroke="#003399"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* Driver position indicator (front top-left in horizontal orientation) */}
            <circle cx="24" cy="22" r="4.5" fill="none" stroke="#071A4B" strokeWidth="1.3" />

            {/* Subtle Golden FOV Beam from Featured Seat 3A on hover / default */}
            <polygon
              points="76,72 22,52 22,90"
              fill={`url(#miniFov-${bus.slug})`}
              className="opacity-70 transition-opacity duration-300 group-hover:opacity-100"
            />

            {/* Data-driven Exact Seat Dots mapped horizontally (Front=Left, Rear=Right) */}
            {deck.seats.map((seat) => {
              // Map yPct (front=12..rear=91) -> X coordinate (front=left .. rear=right)
              const cx = 24 + ((seat.yPct - 10) / 85) * (svgWidth - 42)
              // Map xPct (left=12..right=88) -> Y coordinate (bottom=left door side, top=right driver side)
              const cy = svgHeight - 14 - ((seat.xPct - 10) / 80) * (svgHeight - 28)
              const isFocus = seat.id === (bus.defaultSeatId || '3A')

              return (
                <rect
                  key={seat.id}
                  x={cx - (is60 ? 3.5 : 4.2)}
                  y={cy - (is60 ? 3.2 : 4)}
                  width={is60 ? 7 : 8.4}
                  height={is60 ? 6.4 : 8}
                  rx="2"
                  fill={isFocus ? '#F57C00' : '#DCE6F5'}
                  stroke={isFocus ? '#D96B00' : '#94AFCF'}
                  strokeWidth={isFocus ? '1' : '0.7'}
                />
              )
            })}

            {/* Safety Crimson Emergency Exit Tick on top edge */}
            <line
              x1={svgWidth * 0.58}
              y1="5"
              x2={svgWidth * 0.65}
              y2="5"
              stroke="#D92D20"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h3 className="mt-5 text-xl font-extrabold tracking-tight text-[#071A4B]">{bus.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#475878]">{bus.tagline}</p>

        {/* Crisp Typographic Spec Ledger — NO pill salad! */}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#E2E8F0] pt-3.5 text-xs">
          <div>
            <dt className="text-[#7C8CA8]">Jarak Kaki</dt>
            <dd className="tabular-seat font-bold text-[#071A4B]">~{bus.legroomCm} cm</dd>
          </div>
          <div>
            <dt className="text-[#7C8CA8]">Reclining</dt>
            <dd className="tabular-seat font-bold text-[#071A4B]">Hingga {bus.reclineDegree}°</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[#7C8CA8]">Ideal Untuk</dt>
            <dd className="font-semibold text-[#0B1B3D]">{bus.idealFor}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 pt-2">
        <Link
          href={`/jenis-bus/${bus.slug}`}
          className="inline-flex w-full items-center justify-between rounded-lg border border-[#071A4B] bg-[#071A4B] px-4 py-3 text-sm font-bold text-white transition-colors group-hover:border-[#F57C00] group-hover:bg-[#F57C00]"
        >
          <span>Klik Kursi & Lihat POV</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
