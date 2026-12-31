import type { Metadata } from 'next'
import React from 'react'
import { ExternalLink, Mail, Phone } from 'lucide-react'
import { getHomepageData } from '@/lib/cms'
import { normalizeTelHref } from '@/lib/whatsapp'
import { PageHeader } from '../components/PageHeader'
import { ContactWaFormClient } from '../components/ContactWaFormClient'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Hubungi Kami — Head Office & Lokasi 3 Pool Bus',
  description:
    'Alamat Head Office Jakarta Barat, Pool Bus 1 Cibubur, dan Pool Bus 2 & Workshop Depok Fajar Transport. Hubungi langsung via WhatsApp, Telepon, atau Email.',
}

export default async function ContactPage() {
  const { settings } = await getHomepageData()

  return (
    <>
      <PageHeader
        eyebrow="Kantor Pemasaran & Pool Armada"
        title="Hubungi Kami &"
        emphasis="Kunjungi 3 Pool"
        description="Kunjungi pool armada kami di Jakarta Barat, Cibubur, atau Depok untuk survey unit langsung, atau kirim pesan cepat melalui WhatsApp marketing."
        breadcrumbs={[{ label: 'Hubungi Kami' }]}
        meta={[
          { label: 'Telepon Utama', value: settings.primaryPhone },
          { label: 'Email', value: settings.email },
        ]}
      />

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          {/* 3 Locations — Clean Architectural Divided Columns */}
          <div className="grid grid-cols-1 gap-8 border-b border-[#DCE4F2] pb-12 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-[#DCE4F2]">
            {settings.locations.map((loc, idx) => (
              <article
                key={loc.name}
                className="flex flex-col justify-between lg:px-7 lg:first:pl-0 lg:last:pr-0"
              >
                <div>
                  <span className="tabular-seat font-editorial text-2xl italic text-[#F57C00]">
                    0{idx + 1}
                  </span>
                  <h2 className="mt-2 text-lg font-extrabold text-[#071A4B]">{loc.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475878]">{loc.address}</p>

                  <div className="mt-4 space-y-1.5 border-t border-[#E2E8F0] pt-4">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#7C8CA8] uppercase">
                      Telepon Langsung
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                      {loc.phones.map((phone) => (
                        <a
                          key={phone}
                          href={normalizeTelHref(phone)}
                          className="tabular-seat inline-flex items-center gap-1.5 text-xs font-bold text-[#071A4B] transition-colors hover:text-[#003399]"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#003399]" aria-hidden="true" />
                          <span>{phone}</span>
                        </a>
                      ))}
                    </div>
                    {loc.fax ? (
                      <p className="tabular-seat pt-1 text-xs text-[#64748B]">Fax: {loc.fax}</p>
                    ) : null}
                  </div>
                </div>

                <a
                  href={loc.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#003399] hover:underline"
                >
                  <span>Buka di Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>

          {/* Direct WhatsApp Message Composer + Marketing Email */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-start">
            <ContactWaFormClient settings={settings} />

            <div className="border-t-2 border-[#071A4B] pt-6 lg:border-t-0 lg:border-l lg:border-[#DCE4F2] lg:pt-0 lg:pl-8">
              <p className="text-[11px] font-extrabold tracking-[0.16em] text-[#003399] uppercase">
                Korespondensi Resmi
              </p>
              <h2 className="mt-2 text-lg font-extrabold text-[#071A4B]">
                Email & Jam Operasional
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475878]">
                Untuk pengiriman surat penawaran korporat, <em>purchase order</em>, atau permintaan
                dokumen legalitas perusahaan ({settings.companyLegalName}):
              </p>
              <a
                href={`mailto:${settings.email}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#003399] hover:underline"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{settings.email}</span>
              </a>
              <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs font-semibold text-[#475878]">
                {settings.whatsappDisplay}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
