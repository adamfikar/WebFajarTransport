import type { Metadata } from 'next'
import React from 'react'
import { getHomepageData } from '@/lib/cms'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { PageHeader } from '../components/PageHeader'
import { ClientsDirectoryClient } from '../components/ClientsDirectoryClient'
import { WhatsAppIcon } from '../components/WhatsAppIcon'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Klien Kami — Portofolio Perusahaan & Sekolah',
  description:
    'Fajar Transport dipercaya oleh perusahaan multinasional, pabrik industri, sekolah unggulan, universitas, dan institusi di Jabodetabek & Indonesia sejak 1990.',
}

const SECTOR_CONTEXT = [
  {
    sector: 'Korporat & Pabrik Industri',
    examples: 'Sharp, Omron, HM Sampoerna, FDK, UTAC, KIA',
    detail:
      'Kontrak antar jemput shift karyawan yang disiplin waktu serta charter outing & rapat tahunan perusahaan.',
  },
  {
    sector: 'Sekolah & Universitas',
    examples: 'BPK Penabur, IPEKA, STP Trisakti, Kalam Kudus, Calvin',
    detail:
      'Study tour multi-unit dengan pengemudi terlatih, sabar, dan standar pemeriksaan keselamatan sebelum berangkat.',
  },
  {
    sector: 'Institusi & Hospitality',
    examples: 'PB PASI, Garden Hotel Kemang',
    detail:
      'Transportasi kontingen olahraga, tamu acara resmi, dan layanan shuttle rombongan dengan koordinasi fleksibel.',
  },
]

export default async function KlienPage() {
  const { clients, settings } = await getHomepageData()
  const waCorpHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Halo Fajar Transport, kami dari perusahaan/sekolah/instansi ingin meminta penawaran kerja sama charter bus pariwisata.'
  )

  return (
    <>
      <PageHeader
        eyebrow="Rekam Jejak Kepercayaan"
        title="Dipercaya Korporat,"
        emphasis="Sekolah & Institusi"
        description="Sejak 1990, ketepatan waktu, kebersihan armada, dan standar keselamatan menjadikan Fajar Transport mitra transportasi jangka panjang berbagai organisasi terkemuka."
        breadcrumbs={[{ label: 'Klien' }]}
        meta={[
          { label: 'Klien Terdaftar', value: `${clients.length}+ Institusi` },
          { label: 'Pengalaman', value: 'Sejak 1990' },
        ]}
      />

      {/* Real Sector Proof Context (Replaces Empty Icons) */}
      <section className="border-b border-[#DCE4F2] bg-white py-12">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#DCE4F2]">
            {SECTOR_CONTEXT.map((item, idx) => (
              <div
                key={item.sector}
                className="md:px-7 md:first:pl-0 md:last:pr-0"
              >
                <span className="tabular-seat font-editorial text-2xl italic text-[#F57C00]">
                  0{idx + 1}
                </span>
                <h2 className="mt-1.5 text-base font-extrabold text-[#071A4B]">{item.sector}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475878]">{item.detail}</p>
                <p className="mt-3 text-xs font-semibold text-[#003399]">{item.examples}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Typographic Roster */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <ClientsDirectoryClient clients={clients} />

          <div className="mt-12 flex flex-col gap-4 border-t-2 border-[#071A4B] pt-7 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#071A4B]">
                Butuh penawaran resmi untuk perusahaan, pabrik, atau sekolah Anda?
              </h2>
              <p className="mt-1 text-sm text-[#475878]">
                Tim pemasaran kami siap menyiapkan proposal armada, jadwal, dan spesifikasi unit.
              </p>
            </div>
            <a
              href={waCorpHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#128C46] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0D7037]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Hubungi Marketing via WA</span>
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
