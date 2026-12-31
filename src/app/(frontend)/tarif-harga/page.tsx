import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { CheckCircle2, Info } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { PageHeader } from '../components/PageHeader'
import { TarifEstimatorClient } from '../components/TarifEstimatorClient'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Tarif Harga Sewa Bus Pariwisata',
  description:
    'Panduan komponen tarif harga sewa Big Bus 60 Seat, Big Bus 45 Seat, dan Medium Bus 29 Seat Fajar Transport. Minta penawaran resmi cepat langsung via WhatsApp.',
}

export default async function TarifHargaPage() {
  const { buses, settings } = await getHomepageData()

  return (
    <>
      <PageHeader
        eyebrow="Informasi Tarif & Penawaran"
        title="Tarif Harga"
        emphasis="Sewa Bus Pariwisata"
        description="Tarif sewa bus menyesuaikan rute tujuan, jumlah hari pemakaian, dan kapasitas armada. Kirim detail perjalanan Anda untuk mendapatkan penawaran resmi secara transparan."
        breadcrumbs={[{ label: 'Tarif Harga' }]}
        meta={[
          { label: 'Sistem', value: 'Charter 1 Unit Penuh' },
          { label: 'Penawaran', value: 'Fast Response WA' },
        ]}
      />

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-start">
            <TarifEstimatorClient buses={buses} settings={settings} />

            {/* Transparent Charter Pricing Breakdown */}
            <div className="space-y-8 lg:border-l lg:border-[#DCE4F2] lg:pl-8">
              <div>
                <h2 className="text-lg font-extrabold text-[#071A4B]">
                  Komponen Tarif Sewa Bus Charter
                </h2>

                <div className="mt-5 space-y-5">
                  <div>
                    <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#003399] uppercase">
                      Umumnya Sudah Termasuk
                    </p>
                    <ul role="list" className="mt-2.5 space-y-2.5 text-sm text-[#475878]">
                      {[
                        'Unit bus pariwisata AC penuh sesuai pilihan (60 / 45 / 29 seat)',
                        'Bahan bakar (BBM) selama rute yang disepakati',
                        'Pengemudi profesional & kru pendamping berpengalaman',
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#003399]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#E2E8F0] pt-5">
                    <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
                      Biaya Operasional Lapangan (Menyesuaikan Rute)
                    </p>
                    <ul role="list" className="mt-2.5 space-y-2.5 text-sm text-[#475878]">
                      {[
                        'Biaya tol, parkir wisata/hotel, dan retribusi daerah',
                        'Penyeberangan kapal feri (untuk rute Bali / Sumatra)',
                        'Penginapan & uang makan/tips kru untuk perjalanan menginap',
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Info
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#F57C00]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#DCE4F2] pt-6">
                <h3 className="text-base font-extrabold text-[#071A4B]">
                  Belum Yakin Pilih Kapasitas Bus?
                </h3>
                <p className="mt-1.5 text-sm text-[#475878]">
                  Bandingkan susunan kursi dan lihat POV kabin langsung dari tiap tipe armada:
                </p>
                <ul role="list" className="mt-3.5 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
                  {buses.map((bus) => (
                    <li key={bus.slug} className="py-2.5">
                      <Link
                        href={`/jenis-bus/${bus.slug}`}
                        className="flex items-center justify-between text-sm font-bold text-[#071A4B] hover:text-[#003399]"
                      >
                        <span>
                          {bus.name} ({bus.seatConfigLabel})
                        </span>
                        <span className="text-xs text-[#F57C00]">Lihat POV →</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
