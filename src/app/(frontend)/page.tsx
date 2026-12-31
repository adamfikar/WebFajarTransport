import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { HeroSection } from './components/HeroSection'
import { FleetBlueprintCard } from './components/FleetBlueprintCard'

export const revalidate = 60

export default async function HomePage() {
  const { settings, buses, services, clients } = await getHomepageData()

  return (
    <>
      <HeroSection settings={settings} buses={buses} clients={clients} />

      {/* PILIHAN ARMADA — Proportional Architectural SVG Blueprints (Zero Cloned Photos!) */}
      <section className="bg-white py-16 sm:py-22">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 border-b border-[#DCE4F2] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#003399] uppercase">
                Pilihan Armada Fajar Transport
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.025em] text-[#071A4B] sm:text-[38px] sm:leading-[1.1]">
                Bandingkan Denah,{' '}
                <span className="font-editorial font-normal italic text-[#003399]">
                  Rasakan Sudut Kursinya.
                </span>
              </h2>
            </div>

            <Link
              href="/jenis-bus"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-[#003399] hover:underline"
            >
              <span>Buka Studio Denah & POV</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-[#DCE4F2]">
            {buses.map((bus, idx) => (
              <FleetBlueprintCard key={bus.slug} bus={bus} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* ASYMMETRIC EDITORIAL FEATURE — Real Cabin Photography + 35+ Year Heritage */}
      <section className="border-y border-[#DCE4F2] bg-[#F8FAFD] py-16 sm:py-22">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-center">
            <figure className="overflow-hidden border border-[#DCE4F2] bg-[#071A4B]">
              <img
                src="/images/cabin-pov-base.jpg"
                alt="Interior kabin bus pariwisata Fajar Transport berkonfigurasi 2-2 dengan kursi reclining, TV LCD, dan pencahayaan hangat"
                width={1280}
                height={720}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              <figcaption className="flex items-center justify-between border-t border-[#DCE4F2] bg-white px-4 py-2.5 text-xs text-[#475878]">
                <span className="font-semibold text-[#071A4B]">
                  Kabin AC Full Ducting · TV LCD & Karaoke
                </span>
                <Link href="/fasilitas" className="font-bold text-[#003399] hover:underline">
                  Detail Fasilitas →
                </Link>
              </figcaption>
            </figure>

            <div className="lg:pl-4">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#003399] uppercase">
                Sejak {settings.foundedYear} · {settings.companyLegalName}
              </p>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.025em] text-[#071A4B] sm:text-[36px] sm:leading-[1.12]">
                Standar Perjalanan{' '}
                <span className="font-editorial font-normal italic text-[#003399]">
                  Tanpa Kompromi.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#475878] sm:text-[15px]">
                {settings.aboutSummary}
              </p>

              <blockquote className="mt-6 border-l-2 border-[#F57C00] pl-4">
                <p className="font-editorial text-2xl italic text-[#071A4B]">
                  &ldquo;{settings.motto}&rdquo;
                </p>
              </blockquote>

              <div className="mt-7 flex flex-wrap items-center gap-5 text-sm font-bold">
                <Link
                  href="/about-us"
                  className="inline-flex items-center gap-1.5 text-[#003399] hover:underline"
                >
                  <span>Tentang Kami & Sejarah</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-[#0B1B3D] hover:text-[#003399] hover:underline"
                >
                  <span>Kunjungi 3 Pool Armada</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* 5 Pilar Komitmen — Balanced 5-Column Horizontal Strip (Zero Orphan Grid!) */}
          <div className="mt-14 border-t border-[#DCE4F2] pt-8">
            <ol className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
              {settings.commitments.map((item, idx) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span className="tabular-seat font-editorial text-xl italic text-[#F57C00]">
                    0{idx + 1}
                  </span>
                  <span className="text-sm font-extrabold tracking-tight text-[#071A4B]">
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* MELAYANI — Clean 2-Column Editorial Hairline Ledger (Zero Bento Cards-Inside-Card Slop!) */}
      <section className="bg-white py-16 sm:py-22">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 border-b border-[#DCE4F2] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#003399] uppercase">
                Layanan Charter
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.025em] text-[#071A4B] sm:text-[36px]">
                Melayani Berbagai Skala Perjalanan
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm font-bold">
              <Link
                href="/tarif-harga"
                className="text-[#0B1B3D] transition-colors hover:text-[#003399] hover:underline"
              >
                Panduan Tarif Harga
              </Link>
              <Link
                href="/melayani"
                className="inline-flex items-center gap-1.5 text-[#003399] hover:underline"
              >
                <span>Detail Semua Layanan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-1 divide-y divide-[#E2E8F0] md:grid-cols-2 md:gap-x-12 md:divide-y-0">
            {services.map((service, idx) => (
              <article
                key={service.id}
                className="flex items-start gap-4 border-b border-[#E2E8F0] py-6"
              >
                <span className="tabular-seat pt-0.5 text-xs font-bold text-[#94A3B8]">
                  0{idx + 1}
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#071A4B]">{service.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475878]">
                    {service.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
