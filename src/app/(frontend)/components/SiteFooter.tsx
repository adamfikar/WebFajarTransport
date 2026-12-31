import React from 'react'
import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import type { SiteSettingsDTO } from '@/seed/defaultData'
import { buildWhatsAppUrl, normalizeTelHref } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

/**
 * Light Architectural Footer — allows the official 3-color Fajar Transport logo
 * to sit naturally on crisp white without a pasted "sticker box" patch.
 */
export function SiteFooter({ settings }: { settings: SiteSettingsDTO }) {
  const waHref = buildWhatsAppUrl(settings.whatsappNumber, settings.defaultWhatsappMessage)

  return (
    <footer className="border-t-2 border-[#071A4B] bg-[#FFFFFF] text-[#475878]">
      <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.35fr_1fr_1.1fr]">
          {/* Brand Column — Official Logo Sits Cleanly Directly on Pure White */}
          <div>
            <Link href="/" className="inline-block" aria-label="Fajar Transport — Beranda">
              <img
                src="/images/logo-fajar-transport.png"
                alt="Fajar Transport — Sahabat Perjalanan Anda"
                width={185}
                height={43}
                loading="lazy"
                className="h-[38px] w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-sm font-bold text-[#071A4B]">{settings.companyLegalName}</p>
            <p className="font-editorial mt-1 text-lg italic text-[#003399]">
              &ldquo;{settings.motto}&rdquo;
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#475878]">
              Layanan sewa bus pariwisata Big Bus 60 & 45 Seat serta Medium Bus 29 Seat sejak{' '}
              {settings.foundedYear} untuk rombongan perusahaan, sekolah, dan keluarga.
            </p>
          </div>

          {/* Exact URL Parity Navigation */}
          <nav aria-label="Navigasi Footer">
            <h2 className="text-[11px] font-extrabold tracking-[0.16em] text-[#071A4B] uppercase">
              Jelajahi Situs
            </h2>
            <ul
              role="list"
              className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm font-semibold text-[#0B1B3D]"
            >
              <li>
                <Link href="/" className="transition-colors hover:text-[#003399]">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/jenis-bus" className="transition-colors hover:text-[#003399]">
                  Jenis Bus & POV
                </Link>
              </li>
              <li>
                <Link href="/melayani" className="transition-colors hover:text-[#003399]">
                  Melayani
                </Link>
              </li>
              <li>
                <Link href="/fasilitas" className="transition-colors hover:text-[#003399]">
                  Fasilitas
                </Link>
              </li>
              <li>
                <Link href="/tarif-harga" className="transition-colors hover:text-[#003399]">
                  Tarif Harga
                </Link>
              </li>
              <li>
                <Link href="/klien" className="transition-colors hover:text-[#003399]">
                  Klien Kami
                </Link>
              </li>
              <li>
                <Link href="/about-us" className="transition-colors hover:text-[#003399]">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#003399]">
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </nav>

          {/* Direct Office & Pool Contacts */}
          <div>
            <h2 className="text-[11px] font-extrabold tracking-[0.16em] text-[#071A4B] uppercase">
              Head Office & Pemasaran
            </h2>
            <div className="mt-4 space-y-2.5 text-xs leading-relaxed">
              {settings.locations[0] ? (
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#003399]" aria-hidden="true" />
                  <span>{settings.locations[0].address}</span>
                </p>
              ) : null}
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#003399]" aria-hidden="true" />
                <a
                  href={normalizeTelHref(settings.primaryPhone)}
                  className="tabular-seat font-bold text-[#071A4B] hover:text-[#003399] hover:underline"
                >
                  {settings.primaryPhone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#003399]" aria-hidden="true" />
                <a
                  href={`mailto:${settings.email}`}
                  className="font-bold text-[#071A4B] hover:text-[#003399] hover:underline"
                >
                  {settings.email}
                </a>
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#128C46] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0D7037]"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>WhatsApp Marketing</span>
                </a>
                <Link
                  href="/contact"
                  className="text-xs font-bold text-[#003399] hover:underline"
                >
                  3 Lokasi Pool →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#DCE4F2] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.companyLegalName} (Fajar Transport).
          </p>
          <p className="tabular-seat">Jakarta Barat · Cibubur · Depok — Sejak {settings.foundedYear}</p>
        </div>
      </div>
    </footer>
  )
}
