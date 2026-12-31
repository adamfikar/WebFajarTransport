'use client'

import React, { useMemo, useState } from 'react'
import type { ClientDTO } from '@/seed/defaultData'

type SectorFilter = 'all' | 'corporate' | 'education' | 'institution'

/**
 * Editorial Typographic Client Roster — eliminates 21 repetitive Lucide-icon mini-cards
 * and eliminates the 21st orphan grid gap by using clean hairline directory rows!
 */
export function ClientsDirectoryClient({ clients }: { clients: ClientDTO[] }) {
  const [sector, setSector] = useState<SectorFilter>('all')

  const filteredClients = useMemo(
    () => (sector === 'all' ? clients : clients.filter((c) => c.sector === sector)),
    [clients, sector]
  )

  const sectorLabel = (s: ClientDTO['sector']) =>
    s === 'education'
      ? 'Sekolah & Kampus'
      : s === 'institution'
        ? 'Institusi'
        : 'Korporat & Industri'

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-[#DCE4F2] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-[#475878]">
          Menampilkan{' '}
          <strong className="tabular-seat font-extrabold text-[#071A4B]">
            {filteredClients.length}
          </strong>{' '}
          dari {clients.length} organisasi & institusi
        </p>

        <div
          role="tablist"
          aria-label="Filter kategori klien"
          className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto rounded-xl border border-[#DCE4F2] bg-[#F8FAFD] p-1"
        >
          {[
            { id: 'all', label: `Semua (${clients.length})` },
            { id: 'corporate', label: 'Korporat & Industri' },
            { id: 'education', label: 'Sekolah & Kampus' },
            { id: 'institution', label: 'Institusi' },
          ].map((tab) => {
            const active = sector === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSector(tab.id as SectorFilter)}
                className={`fajar-tab shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#003399] text-white'
                    : 'text-[#475878] hover:bg-white hover:text-[#071A4B]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Multi-column Newspaper / Editorial Roster — Balanced automatically with zero orphan boxes */}
      <ol className="mt-2 columns-1 gap-x-12 md:columns-2 lg:columns-3">
        {filteredClients.map((client, idx) => (
          <li
            key={client.id}
            className="flex break-inside-avoid items-baseline justify-between gap-3 border-b border-[#E2E8F0] py-4"
          >
            <div className="flex items-baseline gap-3">
              <span className="tabular-seat text-[11px] font-bold text-[#94A3B8]">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="text-sm font-extrabold text-[#071A4B]">{client.name}</span>
            </div>
            <span className="shrink-0 text-[11px] font-semibold text-[#64748B]">
              {sectorLabel(client.sector)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
