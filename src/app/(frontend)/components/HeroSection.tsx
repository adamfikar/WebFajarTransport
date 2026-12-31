'use client'

import React, { useId, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { BusDTO, ClientDTO, SiteSettingsDTO } from '@/seed/defaultData'
import { buildQuickInquiryWaUrl } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

interface HeroSectionProps {
  settings: SiteSettingsDTO
  buses: BusDTO[]
  clients: ClientDTO[]
}

/**
 * Full-Bleed Editorial Hero — replaces generic floating rounded-box SaaS template
 * with edge-to-edge photography, refined Sans + Instrument Serif typography, and an
 * integrated architectural WhatsApp inquiry bar.
 */
export function HeroSection({ settings, buses, clients }: HeroSectionProps) {
  const [selectedBusSlug, setSelectedBusSlug] = useState(buses[0]?.slug || 'big-bus-45')
  const [destination, setDestination] = useState('')
  const [dateInput, setDateInput] = useState('')

  const busFieldId = useId()
  const destFieldId = useId()
  const dateFieldId = useId()

  const selectedBus = buses.find((b) => b.slug === selectedBusSlug) || buses[0]

  const handleQuickWaSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const formattedDate = dateInput
      ? new Intl.DateTimeFormat('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(new Date(`${dateInput}T00:00:00`))
      : 'Fleksibel'

    const url = buildQuickInquiryWaUrl({
      phone: settings.whatsappNumber,
      busName: selectedBus
        ? `${selectedBus.name} (${selectedBus.seatConfigLabel})`
        : 'Bus Pariwisata',
      destination,
      dateLabel: formattedDate,
    })
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="relative bg-[#071A4B]">
      {/* True Full-Bleed Editorial Canvas */}
      <div className="relative min-h-[520px] w-full overflow-hidden sm:min-h-[580px] lg:min-h-[620px]">
        <img
          src={settings.heroImageUrl || '/images/hero-bus-dawn.jpg'}
          alt="Armada bus pariwisata Fajar Transport melaju di jalur pegunungan pagi hari"
          width={1600}
          height={900}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center lg:object-[70%_center]"
        />

        {/* Editorial Scrim — deeper on left for razor-sharp typography, transparent on right to showcase bus */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#071A4B] via-[#071A4B]/88 via-46% to-[#071A4B]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#071A4B] to-transparent"
        />

        <div className="relative z-10 mx-auto flex max-w-[1240px] flex-col justify-between px-4 pt-12 pb-12 sm:px-6 sm:pt-16 lg:pt-20">
          <div className="max-w-[590px]">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#FFB86C] uppercase">
              PT. FajarCemerlang BinaKharisma · Sejak {settings.foundedYear}
            </p>

            <h1 className="mt-4 text-[36px] leading-[1.06] font-extrabold tracking-[-0.03em] text-white sm:text-[50px] lg:text-[58px]">
              Bus Pariwisata{' '}
              <span className="font-editorial block font-normal italic text-[#FFD39E] sm:inline">
                Sahabat Perjalanan Anda.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#D7E2F5] sm:text-base">
              {settings.heroSubheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/jenis-bus"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F57C00] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#D96B00]"
              >
                <span>Buka Denah & POV Kursi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/tarif-harga"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <span>Panduan Tarif Harga</span>
              </Link>
            </div>
          </div>

          {/* Architectural Hairline Quick WhatsApp Inquiry Strip — Docked Cleanly, Zero SaaS Floating Card Cliché */}
          <form
            onSubmit={handleQuickWaSubmit}
            aria-label="Konsultasi Cepat Jadwal dan Harga via WhatsApp"
            className="mt-12 border border-white/15 bg-white shadow-floating lg:mt-16"
          >
            <div className="grid grid-cols-1 divide-y divide-[#DCE4F2] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-[1.15fr_1.2fr_0.95fr_auto] lg:divide-x">
              <div className="px-4 py-3.5 sm:px-5">
                <label
                  htmlFor={busFieldId}
                  className="block text-[10px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase"
                >
                  Armada
                </label>
                <select
                  id={busFieldId}
                  value={selectedBusSlug}
                  onChange={(e) => setSelectedBusSlug(e.target.value)}
                  className="mt-1 w-full bg-transparent text-sm font-bold text-[#071A4B] focus:outline-none"
                >
                  {buses.map((bus) => (
                    <option key={bus.slug} value={bus.slug}>
                      {bus.name} ({bus.seatConfigLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="px-4 py-3.5 sm:border-l sm:border-[#DCE4F2] sm:px-5 lg:border-l-0">
                <label
                  htmlFor={destFieldId}
                  className="block text-[10px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase"
                >
                  Tujuan Perjalanan
                </label>
                <input
                  id={destFieldId}
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Bandung, Puncak, Jogja..."
                  className="mt-1 w-full bg-transparent text-sm font-semibold text-[#071A4B] placeholder:font-normal placeholder:text-[#94A3B8] focus:outline-none"
                />
              </div>

              <div className="border-t border-[#DCE4F2] px-4 py-3.5 sm:px-5 lg:border-t-0">
                <label
                  htmlFor={dateFieldId}
                  className="block text-[10px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase"
                >
                  Tanggal Berangkat
                </label>
                <input
                  id={dateFieldId}
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="mt-1 w-full bg-transparent text-sm font-semibold text-[#071A4B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-[#128C46] px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-[#0D7037] sm:col-span-2 lg:col-span-1 lg:px-7"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Tanya Harga via WA</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Smooth Infinite Client Marquee — showcases all 21+ clients with hover-pause & WCAG pause toggle */}
      {clients.length > 0 ? (
        <div className="border-b border-[#DCE4F2] bg-white">
          <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-4 py-3.5 sm:gap-5 sm:px-6">
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-[11px] font-extrabold tracking-[0.14em] text-[#003399] uppercase">
                Dipercaya Oleh
              </span>
              <span
                className="hidden h-3.5 w-[1px] bg-[#CBD5E1] sm:inline-block"
                aria-hidden="true"
              />
            </div>

            <div className="client-marquee-viewport client-marquee-mask min-w-0 flex-1 overflow-x-auto sm:overflow-hidden">
              <div className="client-marquee-track items-center">
                {/* Primary semantic list for screen readers */}
                <ul
                  role="list"
                  className="flex shrink-0 items-center gap-6 pr-6 text-xs font-bold tracking-tight text-[#0B1B3D] sm:text-[13px]"
                >
                  {clients.map((client) => (
                    <li key={client.id} className="inline-flex shrink-0 items-center gap-6">
                      <span className="whitespace-nowrap">{client.name}</span>
                      <span className="text-[#CBD5E1]" aria-hidden="true">
                        /
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Visual duplicate for seamless infinite loop (hidden from assistive tech) */}
                <ul
                  aria-hidden="true"
                  className="flex shrink-0 items-center gap-6 pr-6 text-xs font-bold tracking-tight text-[#0B1B3D] sm:text-[13px]"
                >
                  {clients.map((client) => (
                    <li
                      key={`dup-${client.id}`}
                      className="inline-flex shrink-0 items-center gap-6"
                    >
                      <span className="whitespace-nowrap">{client.name}</span>
                      <span className="text-[#CBD5E1]">/</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Link
              href="/klien"
              className="hidden shrink-0 text-xs font-bold text-[#003399] hover:underline sm:inline"
            >
              Semua Klien →
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  )
}
