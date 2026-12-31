import React from 'react'
import { Phone } from 'lucide-react'
import type { SiteSettingsDTO } from '@/seed/defaultData'
import { buildWhatsAppUrl, normalizeTelHref } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

export function MobileStickyWaBar({ settings }: { settings: SiteSettingsDTO }) {
  const waHref = buildWhatsAppUrl(settings.whatsappNumber, settings.defaultWhatsappMessage)

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCE4F2] bg-white/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      aria-label="Aksi Cepat WhatsApp dan Telepon"
    >
      <div className="mx-auto flex max-w-md items-center gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#128C46] px-4 py-3 text-sm font-bold text-white shadow-sm active:bg-[#0D7037]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>Tanya Harga via WhatsApp</span>
        </a>
        <a
          href={normalizeTelHref(settings.primaryPhone)}
          aria-label={`Telepon Head Office ${settings.primaryPhone}`}
          className="inline-flex h-[44px] w-[52px] shrink-0 items-center justify-center rounded-xl border border-[#DCE4F2] bg-[#F5F8FC] text-[#003399] active:bg-[#EAF0FA]"
        >
          <Phone className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
