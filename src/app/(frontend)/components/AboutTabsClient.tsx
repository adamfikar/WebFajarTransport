'use client'

import React, { useState } from 'react'
import { Award, CheckCircle2 } from 'lucide-react'
import type { SiteSettingsDTO } from '@/seed/defaultData'

type AboutTab = 'visi' | 'misi' | 'moto' | 'komitmen'

export function AboutTabsClient({ settings }: { settings: SiteSettingsDTO }) {
  const [aboutTab, setAboutTab] = useState<AboutTab>('visi')

  return (
    <div className="rounded-[24px] border border-[#DCE4F2] bg-[#F5F8FC] p-5 sm:p-6">
      <div
        role="tablist"
        aria-label="Visi, Misi, Moto, dan Komitmen Fajar Transport"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-xl border border-[#DCE4F2] bg-white p-1"
      >
        {[
          { id: 'visi', label: 'Visi' },
          { id: 'misi', label: 'Misi' },
          { id: 'moto', label: 'Moto' },
          { id: 'komitmen', label: '5 Komitmen' },
        ].map((tab) => {
          const active = aboutTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAboutTab(tab.id as AboutTab)}
              className={`fajar-tab flex-1 shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                active
                  ? 'bg-[#071A4B] text-white'
                  : 'text-[#475878] hover:bg-[#F5F8FC] hover:text-[#0B1B3D]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="mt-5 rounded-2xl border border-[#DCE4F2] bg-white p-5 sm:p-6">
        {aboutTab === 'visi' ? (
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#003399] uppercase">
              <Award className="h-4 w-4 text-[#F57C00]" aria-hidden="true" />
              <span>Visi Perusahaan</span>
            </div>
            <p className="mt-3 text-base leading-relaxed font-semibold text-[#0B1B3D]">
              &ldquo;{settings.vision}&rdquo;
            </p>
          </div>
        ) : null}

        {aboutTab === 'misi' ? (
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#003399] uppercase">
              <Award className="h-4 w-4 text-[#F57C00]" aria-hidden="true" />
              <span>Misi Pelayanan</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#475878] sm:text-base">
              {settings.mission}
            </p>
          </div>
        ) : null}

        {aboutTab === 'moto' ? (
          <div className="py-2">
            <span className="text-xs font-extrabold tracking-wide text-[#003399] uppercase">
              Moto Fajar Transport
            </span>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#071A4B]">
              &ldquo;{settings.motto}&rdquo;
            </p>
            <p className="mt-2 text-sm text-[#475878]">
              Standar pelayanan hangat sejak {settings.foundedYear} agar setiap rombongan kembali
              dengan kenangan perjalanan yang berkesan.
            </p>
          </div>
        ) : null}

        {aboutTab === 'komitmen' ? (
          <div>
            <span className="text-xs font-extrabold tracking-wide text-[#003399] uppercase">
              5 Pilar Komitmen Kami
            </span>
            <ul role="list" className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {settings.commitments.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 rounded-xl bg-[#F5F8FC] px-3.5 py-2.5 text-sm font-bold text-[#0B1B3D]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#003399]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  )
}
