import type { Metadata } from 'next'
import React, { Suspense } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { FleetSeatPovExplorer } from '../components/FleetSeatPovExplorer'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Jenis Bus & Denah Kursi Interaktif (POV Penumpang)',
  description:
    'Pilihan armada Fajar Transport: Big Bus 60 Seat (2-3), Big Bus 45 Seat (2-2), dan Medium Bus 29 Seat (2-2). Klik kursi pada denah untuk melihat POV kabin penumpang.',
}

export default async function JenisBusPage() {
  const { buses, settings } = await getHomepageData()

  return (
    <>
      {/* Ultra-slim breadcrumb bar — ZERO wasted 240px dark slab so Seat Map & POV fill screen 1! */}
      <div className="border-b border-[#EAF0FA] bg-[#F8FAFD]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-4 py-2.5 text-xs sm:px-6">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 font-medium text-[#64748B]">
              <li>
                <Link href="/" className="hover:text-[#003399]">
                  Beranda
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                <span aria-current="page" className="font-semibold text-[#071A4B]">
                  Jenis Bus & Studio POV
                </span>
              </li>
            </ol>
          </nav>
          <span className="hidden text-[11px] font-medium text-[#64748B] sm:inline">
            Klik kursi mana saja pada denah · Geser layar POV untuk melihat sekitar
          </span>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
            <div className="h-[560px] rounded-3xl border border-[#DCE4F2] bg-[#F5F8FC]" />
          </div>
        }
      >
        <FleetSeatPovExplorer buses={buses} settings={settings} compactHeader />
      </Suspense>

      {/* Semantic Fleet Comparison Table */}
      <section className="border-t border-[#DCE4F2] bg-[#F8FAFD] py-14 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#071A4B] sm:text-2xl">
                Perbandingan Spesifikasi 3 Lini Armada
              </h2>
              <p className="mt-1 text-sm text-[#475878]">
                Ringkasan kapasitas, ruang kaki, dan kecocokan rute setiap tipe bus.
              </p>
            </div>
            <Link
              href="/tarif-harga"
              className="text-xs font-bold text-[#003399] hover:underline"
            >
              Minta Penawaran Tarif →
            </Link>
          </div>

          <div className="mt-6 overflow-x-auto border border-[#DCE4F2] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <caption className="visually-hidden">
                Perbandingan spesifikasi armada Fajar Transport
              </caption>
              <thead>
                <tr className="border-b border-[#DCE4F2] bg-[#F8FAFD] text-[11px] font-extrabold tracking-wider text-[#071A4B] uppercase">
                  <th scope="col" className="px-5 py-3.5">
                    Jenis Armada
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Kapasitas
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Konfigurasi
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Legroom / Recline
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Ideal Untuk
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAF0FA]">
                {buses.map((bus) => (
                  <tr key={bus.slug} className="hover:bg-[#F8FAFD]">
                    <th scope="row" className="px-5 py-4 font-extrabold text-[#071A4B]">
                      {bus.name}
                    </th>
                    <td className="tabular-seat px-5 py-4 font-bold text-[#003399]">
                      {bus.seatCount} Seat AC
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#475878]">
                      {bus.seatConfigLabel}
                    </td>
                    <td className="tabular-seat px-5 py-4 text-[#475878]">
                      ~{bus.legroomCm} cm · {bus.reclineDegree}°
                    </td>
                    <td className="px-5 py-4 text-xs text-[#475878]">{bus.idealFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
