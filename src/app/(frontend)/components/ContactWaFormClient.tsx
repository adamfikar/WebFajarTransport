'use client'

import React, { useId, useState } from 'react'
import { Building2, MessageSquare, User } from 'lucide-react'
import type { SiteSettingsDTO } from '@/seed/defaultData'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

export function ContactWaFormClient({ settings }: { settings: SiteSettingsDTO }) {
  const [name, setName] = useState('')
  const [org, setOrg] = useState('')
  const [message, setMessage] = useState('')

  const nameId = useId()
  const orgId = useId()
  const msgId = useId()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const composed = [
      `Halo Fajar Transport, perkenalkan saya *${name.trim() || 'Calon Pelanggan'}*${
        org.trim() ? ` (${org.trim()})` : ''
      }.`,
      '',
      message.trim() || settings.defaultWhatsappMessage,
    ].join('\n')

    window.open(buildWhatsAppUrl(settings.whatsappNumber, composed), '_blank', 'noopener,noreferrer')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[24px] border border-[#DCE4F2] bg-white p-6 shadow-card sm:p-7"
    >
      <h2 className="text-xl font-extrabold text-[#0B1B3D]">Kirim Pesan Cepat via WhatsApp</h2>
      <p className="mt-1 text-sm text-[#475878]">
        Butuh penawaran, survey armada di pool, atau konsultasi rute? Tulis pesan Anda dan langsung
        terhubung dengan tim marketing kami.
      </p>

      <div className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={nameId}
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
            >
              <User className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
              <span>Nama Anda</span>
            </label>
            <input
              id={nameId}
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap"
              className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#0B1B3D] placeholder:text-[#7C8CA8] hover:border-[#0F48C4]"
            />
          </div>

          <div>
            <label
              htmlFor={orgId}
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
            >
              <Building2 className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
              <span>Perusahaan / Sekolah / Komunitas (Opsional)</span>
            </label>
            <input
              id={orgId}
              type="text"
              autoComplete="organization"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder="Contoh: PT Maju / SMA Negeri 1"
              className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#0B1B3D] placeholder:text-[#7C8CA8] hover:border-[#0F48C4]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={msgId}
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
            <span>Pesan / Rencana Perjalanan</span>
          </label>
          <textarea
            id={msgId}
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Contoh: Halo, kami butuh 2 unit Big Bus 45 Seat untuk outing ke Bandung tanggal 20-21 September..."
            className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#0B1B3D] placeholder:text-[#7C8CA8] hover:border-[#0F48C4]"
          />
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#128C46] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0D7037] sm:w-auto"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>Lanjutkan ke WhatsApp</span>
        </button>
      </div>
    </form>
  )
}
