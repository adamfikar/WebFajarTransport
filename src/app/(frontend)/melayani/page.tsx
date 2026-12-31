import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { PageHeader } from '../components/PageHeader'
import { WhatsAppIcon } from '../components/WhatsAppIcon'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Melayani — Layanan Sewa Bus Pariwisata & Charter',
  description:
    'Fajar Transport melayani Domestik Tour, Inbound Tour, Incentive & Corporate Outing, Study Tour Sekolah, Wisata Ziarah, Antar Jemput Karyawan, hingga Rombongan Haji.',
}

const STEPS = [
  {
    num: '01',
    title: 'Pilih Armada & Cek POV Kursi',
    desc: 'Sesuaikan kapasitas rombongan dengan Big Bus 60 Seat, Big Bus 45 Seat, atau Medium Bus 29 Seat dan lihat langsung kondisi kabinnya.',
  },
  {
    num: '02',
    title: 'Kirim Rute & Tanggal via WhatsApp',
    desc: 'Sampaikan kota tujuan, titik penjemputan, dan durasi hari kepada tim pemasaran kami — respon cepat setiap hari.',
  },
  {
    num: '03',
    title: 'Unit Siap & Pengemudi Profesional',
    desc: 'Armada prima diberangkatkan tepat waktu dari pool Jakarta Barat, Cibubur, atau Depok dengan kru ramah dan berpengalaman.',
  },
]

const RECOMMENDED_BUS: Record<string, { label: string; href: string }> = {
  Wisata: { label: 'Big Bus 45 Seat (2-2)', href: '/jenis-bus/big-bus-45' },
  Korporat: { label: 'Big Bus 45 Seat (2-2)', href: '/jenis-bus/big-bus-45' },
  Pendidikan: { label: 'Big Bus 60 Seat (2-3)', href: '/jenis-bus/big-bus-60' },
  Religi: { label: 'Big Bus 60 Seat (2-3)', href: '/jenis-bus/big-bus-60' },
  'Kontrak Rutin': { label: 'Big Bus 60 / Medium 29', href: '/jenis-bus' },
  Keluarga: { label: 'Medium Bus 29 Seat (2-2)', href: '/jenis-bus/medium-bus-29' },
}

export default async function MelayaniPage() {
  const { services, settings } = await getHomepageData()
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Halo Fajar Transport, saya ingin konsultasi paket layanan charter bus pariwisata.'
  )

  return (
    <>
      <PageHeader
        eyebrow="Bidang Usaha & Layanan"
        title="Melayani Berbagai"
        emphasis="Kebutuhan Rombongan"
        description="Didukung manajemen pelayanan berpengalaman sejak 1990 dan tim kru profesional untuk memastikan perjalanan wisata, perusahaan, sekolah, maupun ibadah berjalan tepat waktu."
        breadcrumbs={[{ label: 'Melayani' }]}
        meta={[
          { label: 'Jangkauan', value: 'Jabodetabek · Jawa · Bali' },
          { label: 'Pemesanan', value: 'Langsung via WhatsApp' },
        ]}
      />

      {/* Editorial Numbered Service Ledger — Clean & Quiet, Zero Repeated WA Spam */}
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="divide-y divide-[#DCE4F2] border-y border-[#DCE4F2]">
            {services.map((service, idx) => {
              const rec = RECOMMENDED_BUS[service.tag] || {
                label: 'Lihat Pilihan Bus',
                href: '/jenis-bus',
              }

              return (
                <article
                  key={service.id}
                  className="grid grid-cols-1 gap-4 py-7 lg:grid-cols-[72px_1.05fr_1.55fr] lg:items-baseline lg:gap-8"
                >
                  <span className="tabular-seat font-editorial text-3xl italic text-[#F57C00]">
                    0{idx + 1}
                  </span>

                  <div>
                    <span className="text-[11px] font-extrabold tracking-[0.14em] text-[#003399] uppercase">
                      {service.tag}
                    </span>
                    <h2 className="mt-1 text-xl font-extrabold text-[#071A4B]">{service.title}</h2>
                  </div>

                  <div>
                    <p className="text-sm leading-relaxed text-[#475878]">{service.description}</p>
                    <p className="mt-2.5 text-xs text-[#64748B]">
                      Rekomendasi armada:{' '}
                      <Link href={rec.href} className="font-bold text-[#003399] hover:underline">
                        {rec.label} →
                      </Link>
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Clean Horizontal 3-Step Charter Rail (No Boxed Cards) */}
      <section className="border-t border-[#DCE4F2] bg-[#F8FAFD] py-14 sm:py-18">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-extrabold tracking-[0.16em] text-[#003399] uppercase">
                Alur Pemesanan
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold text-[#071A4B] sm:text-3xl">
                3 Langkah Charter via WhatsApp
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/jenis-bus"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F57C00] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#D96B00]"
              >
                <span>Cek Denah & POV</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#128C46] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0D7037]"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>Chat Marketing</span>
              </a>
            </div>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
            {STEPS.map((step) => (
              <li key={step.num} className="border-t-2 border-[#071A4B] pt-5">
                <span className="tabular-seat font-editorial text-3xl italic text-[#003399]">
                  {step.num}
                </span>
                <h3 className="mt-2.5 text-base font-extrabold text-[#071A4B]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475878]">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
