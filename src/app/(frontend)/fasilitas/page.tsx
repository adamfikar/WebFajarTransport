import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { PageHeader } from '../components/PageHeader'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Fasilitas Kabin & Standar Keselamatan',
  description:
    'Fasilitas lengkap bus pariwisata Fajar Transport: Reclining Seat ergonomis, AC dingin, TV LCD & Karaoke, Dispenser kabin, Bagasi bawah luas, Pintu Darurat, APAR, dan Palu Pemecah Kaca.',
}

const CABIN_CALLOUTS = [
  {
    num: '01',
    title: 'Kursi Reclining & Headrest Bersih',
    note: 'Sandaran ergonomis hingga 135° dengan sarung kepala diganti bersih setiap keberangkatan.',
    pos: 'left-[26%] bottom-[24%]',
  },
  {
    num: '02',
    title: 'Layar TV LCD & Audio Karaoke',
    note: 'Monitor depan dan tengah dengan sistem audio jernih untuk kebersamaan rombongan.',
    pos: 'left-1/2 top-[24%] -translate-x-1/2',
  },
  {
    num: '03',
    title: 'Kisi AC Individu & Lampu Baca',
    note: 'Pengaturan aliran udara sejuk dan pencahayaan kabin di atas setiap baris kursi.',
    pos: 'left-[16%] top-[19%]',
  },
  {
    num: '04',
    title: 'Jendela Panorama & Tirai Lipat',
    note: 'Kaca lebar bebas halangan lengkap dengan tirai peneduh saat perjalanan siang.',
    pos: 'right-[14%] top-[44%]',
  },
]

export default async function FasilitasPage() {
  const { facilities } = await getHomepageData()
  const comfortFacilities = facilities.filter((f) => f.category !== 'safety')
  const safetyFacilities = facilities.filter((f) => f.category === 'safety')

  return (
    <>
      <PageHeader
        eyebrow="Standar Armada Fajar Transport"
        title="Fasilitas Kabin &"
        emphasis="Keselamatan"
        description="Seluruh unit dirawat berkala di workshop kami sendiri di Depok dan Cibubur agar kabin selalu bersih, sejuk, dan siap menempuh perjalanan jarak dekat maupun jarak jauh."
        breadcrumbs={[{ label: 'Fasilitas' }]}
        meta={[
          { label: 'Perawatan', value: 'Workshop Mandiri' },
          { label: 'Standar', value: 'AC · TV · APAR · Exit' },
        ]}
      />

      {/* SHOW, DON'T JUST TELL: Real Annotated Cabin Inspection Photograph */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-start">
            <figure className="relative overflow-hidden border border-[#DCE4F2] bg-[#071A4B]">
              <img
                src="/images/cabin-pov-base.jpg"
                alt="Inspeksi fasilitas dalam kabin bus pariwisata Fajar Transport"
                width={1280}
                height={720}
                fetchPriority="high"
                className="aspect-[16/10] w-full object-cover"
              />
              {/* Clean numbered visual pins matching the ledger beside it */}
              {CABIN_CALLOUTS.map((pin) => (
                <span
                  key={pin.num}
                  aria-hidden="true"
                  className={`tabular-seat absolute hidden h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#F57C00] text-[11px] font-extrabold text-white shadow-md sm:inline-flex ${pin.pos}`}
                >
                  {pin.num}
                </span>
              ))}
            </figure>

            <div>
              <h2 className="text-xl font-extrabold text-[#071A4B] sm:text-2xl">
                Anatomi Kenyamanan Kabin
              </h2>
              <p className="mt-1.5 text-sm text-[#475878]">
                Titik fasilitas utama yang langsung dirasakan penumpang sepanjang perjalanan.
              </p>

              <ol className="mt-5 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
                {CABIN_CALLOUTS.map((item) => (
                  <li key={item.num} className="flex items-start gap-3.5 py-3.5">
                    <span className="tabular-seat mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF4E8] text-[11px] font-extrabold text-[#D96B00]">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#071A4B]">{item.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#475878]">{item.note}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-5">
                <Link
                  href="/jenis-bus"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F57C00] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#D96B00]"
                >
                  <span>Cek Kabin via POV Tiap Kursi</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Complete Comfort Ledger — 2-Column Editorial Specification List (Zero 5-in-3 Orphan Hole, Zero Blue Icon Squares!) */}
          <div className="mt-14 border-t border-[#DCE4F2] pt-12">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#071A4B] sm:text-3xl">
                Rincian Fasilitas Kenyamanan & Hiburan
              </h2>
              <span className="tabular-seat text-xs font-bold text-[#64748B]">
                {comfortFacilities.length} Fasilitas Utama
              </span>
            </div>

            <div className="mt-6 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {comfortFacilities.map((facility, idx) => (
                <article
                  key={facility.id}
                  className="grid grid-cols-1 gap-2 py-5 md:grid-cols-[64px_1fr_1.45fr] md:items-baseline md:gap-8"
                >
                  <span className="tabular-seat font-editorial text-2xl italic text-[#003399]">
                    0{idx + 1}
                  </span>
                  <h3 className="text-base font-extrabold text-[#071A4B]">{facility.title}</h3>
                  <p className="text-sm leading-relaxed text-[#475878]">
                    {facility.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Safety Standards — Authoritative Architectural Safety Protocol Band (Crimson Left Rule, Zero Icon Box Slop) */}
      <section className="border-t border-[#DCE4F2] bg-[#F8FAFD] py-14 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.5fr] lg:items-start">
            <div className="border-l-[3px] border-[#D92D20] pl-5">
              <p className="text-[11px] font-extrabold tracking-[0.16em] text-[#D92D20] uppercase">
                Protokol Keselamatan Wajib
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#071A4B] sm:text-3xl">
                Standar Keamanan Setiap Keberangkatan
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475878]">
                Kelengkapan darurat diperiksa sebelum unit meninggalkan pool Cibubur maupun Depok.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {safetyFacilities.map((facility) => (
                <article
                  key={facility.id}
                  className="border-t-2 border-[#D92D20] bg-white p-6 shadow-xs"
                >
                  <h3 className="text-base font-extrabold text-[#071A4B]">{facility.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475878]">
                    {facility.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
