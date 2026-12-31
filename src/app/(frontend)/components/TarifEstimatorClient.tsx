'use client'

import React, { useId, useState } from 'react'
import { Bus, Calendar, Clock, MapPin, Navigation } from 'lucide-react'
import type { BusDTO, SiteSettingsDTO } from '@/seed/defaultData'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

interface Props {
  buses: BusDTO[]
  settings: SiteSettingsDTO
}

export function TarifEstimatorClient({ buses, settings }: Props) {
  const [busSlug, setBusSlug] = useState(buses[0]?.slug || 'big-bus-45')
  const [pickup, setPickup] = useState('')
  const [destination, setDestination] = useState('')
  const [duration, setDuration] = useState('1 Hari (PP / Dalam Kota)')
  const [dateInput, setDateInput] = useState('')
  const [notes, setNotes] = useState('')

  const busId = useId()
  const pickupId = useId()
  const destId = useId()
  const durId = useId()
  const dateId = useId()
  const notesId = useId()

  const selectedBus = buses.find((b) => b.slug === busSlug) || buses[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const formattedDate = dateInput
      ? new Intl.DateTimeFormat('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date(`${dateInput}T00:00:00`))
      : 'Fleksibel'

    const lines = [
      'Halo Tim Pemasaran Fajar Transport, mohon penawaran tarif sewa bus dengan rincian berikut:',
      `• Armada: ${selectedBus ? `${selectedBus.name} (${selectedBus.seatConfigLabel})` : 'Bus Pariwisata'}`,
      `• Titik Jemput: ${pickup.trim() || 'Jabodetabek'}`,
      `• Tujuan: ${destination.trim() || 'Belum ditentukan'}`,
      `• Durasi: ${duration}`,
      `• Rencana Tanggal: ${formattedDate}`,
    ]
    if (notes.trim()) {
      lines.push(`• Catatan Tambahan: ${notes.trim()}`)
    }
    lines.push('', 'Terima kasih!')

    const url = buildWhatsAppUrl(settings.whatsappNumber, lines.join('\n'))
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[24px] border border-[#DCE4F2] bg-white p-6 shadow-card sm:p-7"
    >
      <div className="border-b border-[#EAF0FA] pb-4">
        <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#003399] uppercase">
          Penawaran Resmi via WhatsApp
        </p>
        <h2 className="mt-2 text-xl font-extrabold text-[#071A4B]">
          Minta Estimasi Tarif Sesuai Rute Anda
        </h2>
        <p className="mt-1 text-sm text-[#475878]">
          Isi rincian perjalanan di bawah — pesan otomatis tersusun rapi dan langsung terhubung ke
          tim pemasaran Fajar Transport.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor={busId}
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
          >
            <Bus className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
            <span>Pilih Jenis Armada</span>
          </label>
          <select
            id={busId}
            value={busSlug}
            onChange={(e) => setBusSlug(e.target.value)}
            className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm font-semibold text-[#0B1B3D] hover:border-[#0F48C4]"
          >
            {buses.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name} — {b.seatCount} Seat ({b.seatConfigLabel})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={pickupId}
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
          >
            <Navigation className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
            <span>Titik Penjemputan</span>
          </label>
          <input
            id={pickupId}
            type="text"
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            placeholder="Contoh: Jakarta Barat / Depok / Bekasi"
            className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#0B1B3D] placeholder:text-[#7C8CA8] hover:border-[#0F48C4]"
          />
        </div>

        <div>
          <label
            htmlFor={destId}
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
            <span>Kota / Lokasi Tujuan</span>
          </label>
          <input
            id={destId}
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Contoh: Bandung, Puncak, Jogja, Bali"
            className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#0B1B3D] placeholder:text-[#7C8CA8] hover:border-[#0F48C4]"
          />
        </div>

        <div>
          <label
            htmlFor={durId}
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
          >
            <Clock className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
            <span>Durasi Pemakaian</span>
          </label>
          <select
            id={durId}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm font-semibold text-[#0B1B3D] hover:border-[#0F48C4]"
          >
            <option>1 Hari (PP / Dalam Kota)</option>
            <option>2 Hari 1 Malam</option>
            <option>3 Hari 2 Malam</option>
            <option>4+ Hari (Tour Jawa / Bali)</option>
            <option>Kontrak Rutin / Antar Jemput</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={dateId}
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
            <span>Rencana Tanggal Berangkat</span>
          </label>
          <input
            id={dateId}
            type="date"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#0B1B3D] hover:border-[#0F48C4]"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={notesId} className="mb-1.5 block text-xs font-bold text-[#0B1B3D]">
            Catatan Tambahan (Opsional)
          </label>
          <input
            id={notesId}
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Butuh 2 unit bus / rombongan study tour sekolah"
            className="w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#0B1B3D] placeholder:text-[#7C8CA8] hover:border-[#0F48C4]"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#475878]">{settings.whatsappDisplay}</p>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#128C46] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0D7037]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>Kirim Permintaan Tarif ke WhatsApp</span>
        </button>
      </div>
    </form>
  )
}
