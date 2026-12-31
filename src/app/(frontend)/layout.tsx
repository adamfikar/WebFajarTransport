import type { Metadata } from 'next'
import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google'
import React from 'react'
import { getHomepageData } from '@/lib/cms'
import { Navbar } from './components/Navbar'
import { SiteFooter } from './components/SiteFooter'
import { MobileStickyWaBar } from './components/MobileStickyWaBar'
import './globals.css'

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  icons: {
    icon: '/images/fajar-emblem.png',
  },
  title: {
    default: 'Fajar Transport — Sewa Bus Pariwisata Terpercaya Sejak 1990',
    template: '%s | Fajar Transport',
  },
  description:
    'PT. FajarCemerlang BinaKharisma (Fajar Transport). Sewa Bus Pariwisata Big Bus 60 & 45 Seat hingga Medium Bus 29 Seat. Cek denah kursi interaktif dan lihat POV penumpang sebelum konsultasi via WhatsApp.',
  openGraph: {
    title: 'Fajar Transport — Sahabat Perjalanan Anda Sejak 1990',
    description:
      'Jelajahi denah kursi interaktif & POV kabin Big Bus 60 Seat, Big Bus 45 Seat, dan Medium Bus 29 Seat Fajar Transport.',
    type: 'website',
    locale: 'id_ID',
  },
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getHomepageData()

  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-screen bg-[#FFFFFF] text-[#0B1B3D] antialiased selection:bg-[#FFF4E8] selection:text-[#071A4B]">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-[100] rounded-xl bg-[#071A4B] px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
        >
          Lewati ke konten utama
        </a>

        <div className="flex min-h-screen flex-col pb-16 md:pb-0">
          <Navbar settings={settings} />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter settings={settings} />
          <MobileStickyWaBar settings={settings} />
        </div>
      </body>
    </html>
  )
}
