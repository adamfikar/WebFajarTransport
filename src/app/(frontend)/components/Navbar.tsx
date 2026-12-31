'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Phone, X } from 'lucide-react'
import type { SiteSettingsDTO } from '@/seed/defaultData'
import { buildWhatsAppUrl, normalizeTelHref } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

// 100% Exact URL Parity with fajartransport.com!
const NAV_ITEMS = [
  { label: 'Jenis Bus', href: '/jenis-bus' },
  { label: 'Melayani', href: '/melayani' },
  { label: 'Fasilitas', href: '/fasilitas' },
  { label: 'Tarif Harga', href: '/tarif-harga' },
  { label: 'Klien', href: '/klien' },
  { label: 'Tentang Kami', href: '/about-us' },
  { label: 'Hubungi Kami', href: '/contact' },
]

export function Navbar({ settings }: { settings: SiteSettingsDTO }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const waHref = buildWhatsAppUrl(settings.whatsappNumber, settings.defaultWhatsappMessage)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const isActivePath = (href: string) => {
    if (href === '/jenis-bus') {
      return pathname === '/jenis-bus' || pathname.startsWith('/jenis-bus/')
    }
    return pathname === href
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#DCE4F2] bg-white/95 backdrop-blur-md">
      {/* White Sanctuary Header — preserves official 3-color Fajar Transport logo */}
      <div className="mx-auto flex h-[64px] max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[76px]">
        <Link
          href="/"
          className="flex shrink-0 items-center py-1.5"
          aria-label="Fajar Transport — Beranda"
        >
          <img
            src="/images/logo-fajar-transport.png"
            alt="Fajar Transport — Sahabat Perjalanan Anda"
            width={182}
            height={42}
            className="h-[32px] w-auto object-contain sm:h-[36px] lg:h-[40px]"
          />
        </Link>

        <nav aria-label="Utama" className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-colors xl:px-3 xl:text-sm ${
                  active
                    ? 'bg-[#EDF3FF] font-bold text-[#003399]'
                    : 'text-[#0B1B3D] hover:bg-[#F5F8FC] hover:text-[#003399]'
                }`}
              >
                <span>{item.label}</span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[1px] h-[2.5px] rounded-full bg-[#F57C00]"
                  />
                ) : null}
              </Link>
            )
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#128C46] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0D7037]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Chat WhatsApp</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4F2] bg-white text-[#0B1B3D] transition-colors hover:bg-[#F5F8FC] lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#DCE4F2] bg-white px-4 pt-3 pb-5 shadow-floating lg:hidden"
        >
          <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
            <Link
              href="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname === '/'
                  ? 'bg-[#EDF3FF] font-bold text-[#003399]'
                  : 'text-[#0B1B3D] hover:bg-[#F5F8FC]'
              }`}
            >
              Beranda
            </Link>
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#EDF3FF] font-bold text-[#003399]'
                      : 'text-[#0B1B3D] hover:bg-[#F5F8FC]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#DCE4F2] pt-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#128C46] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0D7037]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Konsultasi via WhatsApp</span>
            </a>
            <a
              href={normalizeTelHref(settings.primaryPhone)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] px-4 py-2.5 text-sm font-semibold text-[#0B1B3D]"
            >
              <Phone className="h-4 w-4 text-[#003399]" aria-hidden="true" />
              <span>{settings.primaryPhone}</span>
            </a>
          </div>
        </div>
      ) : null}
    </header>
  )
}
