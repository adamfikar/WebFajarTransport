import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { PageHeader } from '../components/PageHeader'
import { AboutTabsClient } from '../components/AboutTabsClient'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Tentang Kami — Sejarah, Visi, Misi & Komitmen',
  description:
    'Mengenal PT. FajarCemerlang BinaKharisma (Fajar Transport), perusahaan bus pariwisata berpengalaman sejak 1990 dengan 100+ kru profesional dan 3 pool operasional.',
}

export default async function AboutUsPage() {
  const { settings } = await getHomepageData()

  return (
    <>
      <PageHeader
        eyebrow={`Berdiri Sejak ${settings.foundedYear}`}
        title={settings.companyLegalName}
        emphasis="(Fajar Transport)"
        description="Lebih dari tiga dekade melayani transportasi wisata, korporat, dan pendidikan dengan armada terawat serta kru yang ramah dan profesional."
        breadcrumbs={[{ label: 'Tentang Kami' }]}
        meta={[
          { label: 'Berdiri', value: 'Oktober 1990' },
          { label: 'Tim & Kru', value: '100+ Staf' },
          { label: 'Operasional', value: '3 Pool Armada' },
        ]}
      />

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#071A4B] sm:text-3xl">
                Perjalanan Kami —{' '}
                <span className="font-editorial font-normal italic text-[#003399]">
                  Sahabat Perjalanan Anda
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#475878] sm:text-base">
                {settings.aboutSummary}
              </p>

              {/* Editorial Milestones (replaces 3 generic metric boxes) */}
              <dl className="mt-8 grid grid-cols-3 gap-6 border-y border-[#DCE4F2] py-5">
                <div>
                  <dt className="text-[11px] font-bold tracking-wider text-[#64748B] uppercase">
                    Pengalaman
                  </dt>
                  <dd className="tabular-seat font-editorial mt-1 text-4xl text-[#071A4B]">35+</dd>
                  <dd className="text-xs text-[#475878]">Tahun melayani</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold tracking-wider text-[#64748B] uppercase">
                    SDM Terlatih
                  </dt>
                  <dd className="tabular-seat font-editorial mt-1 text-4xl text-[#071A4B]">100+</dd>
                  <dd className="text-xs text-[#475878]">Kru & staf</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold tracking-wider text-[#64748B] uppercase">
                    Basis Armada
                  </dt>
                  <dd className="tabular-seat font-editorial mt-1 text-4xl text-[#F57C00]">3 Pool</dd>
                  <dd className="text-xs text-[#475878]">Jkt · Cibubur · Depok</dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap items-center gap-5 text-sm font-bold">
                <Link
                  href="/jenis-bus"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F57C00] px-5 py-3 text-white hover:bg-[#D96B00]"
                >
                  <span>Buka Denah & POV Kursi</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/klien"
                  className="inline-flex items-center gap-1.5 text-[#003399] hover:underline"
                >
                  <span>Lihat Daftar Klien</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <AboutTabsClient settings={settings} />
          </div>
        </div>
      </section>
    </>
  )
}
