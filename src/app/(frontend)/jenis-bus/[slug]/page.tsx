import type { Metadata } from 'next'
import React, { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { FleetSeatPovExplorer } from '../../components/FleetSeatPovExplorer'

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { buses } = await getHomepageData()
  const bus = buses.find((b) => b.slug === slug)
  if (!bus) {
    return { title: 'Armada Tidak Ditemukan' }
  }
  return {
    title: `${bus.name} (${bus.seatConfigLabel}) — Denah Kursi & POV Kabin`,
    description: `${bus.tagline} Jelajahi ${bus.seatCount} kursi interaktif dan lihat POV penumpang langsung sebelum konsultasi sewa via WhatsApp.`,
  }
}

export default async function BusDetailPage({ params }: PageProps) {
  const { slug } = await params
  const { buses, settings } = await getHomepageData()
  const bus = buses.find((b) => b.slug === slug)

  if (!bus) {
    notFound()
  }

  return (
    <>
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
                <Link href="/jenis-bus" className="hover:text-[#003399]">
                  Jenis Bus
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                <span aria-current="page" className="font-semibold text-[#071A4B]">
                  {bus.name} ({bus.seatConfigLabel})
                </span>
              </li>
            </ol>
          </nav>
          <span className="hidden text-[11px] font-medium text-[#64748B] sm:inline">
            Link halaman ini dapat langsung dibagikan ke grup WA rombongan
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
        <FleetSeatPovExplorer
          buses={buses}
          settings={settings}
          initialBusSlug={bus.slug}
          compactHeader
        />
      </Suspense>
    </>
  )
}
