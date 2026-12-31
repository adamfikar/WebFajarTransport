import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  DEFAULT_BUSES,
  DEFAULT_CLIENTS,
  DEFAULT_FACILITIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  type BusDTO,
  type ClientDTO,
  type FacilityDTO,
  type LayoutPreset,
  type ServiceDTO,
  type SiteSettingsDTO,
} from '@/seed/defaultData'
import { sanitizeExternalUrl, sanitizeImageUrl } from '@/lib/sanitizeUrl'

interface MediaLike {
  url?: string | null
}

function resolveMediaUrl(media: unknown, fallback: string): { url: string; isCustom: boolean } {
  if (media && typeof media === 'object' && 'url' in media) {
    const url = (media as MediaLike).url
    if (typeof url === 'string' && url.length > 0) {
      return { url: sanitizeImageUrl(url, fallback), isCustom: true }
    }
  }
  return { url: sanitizeImageUrl(fallback, '/images/cabin-pov-base.jpg'), isCustom: false }
}

export interface HomepageData {
  settings: SiteSettingsDTO
  buses: BusDTO[]
  facilities: FacilityDTO[]
  services: ServiceDTO[]
  clients: ClientDTO[]
  cmsConnected: boolean
}

export const getHomepageData = cache(async (): Promise<HomepageData> => {
  const hasRemoteDatabase = Boolean(
    process.env.DATABASE_URI?.startsWith('postgres') ||
      process.env.DATABASE_URL_POOLED?.startsWith('postgres') ||
      process.env.DATABASE_URL?.startsWith('postgres') ||
      process.env.POSTGRES_URL?.startsWith('postgres')
  )
  // During Vercel builds before a Postgres store is linked, serve baked-in defaults without touching ephemeral SQLite
  if (
    process.env.VERCEL === '1' &&
    process.env.NEXT_PHASE === 'phase-production-build' &&
    !hasRemoteDatabase
  ) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      buses: DEFAULT_BUSES,
      facilities: DEFAULT_FACILITIES,
      services: DEFAULT_SERVICES,
      clients: DEFAULT_CLIENTS,
      cmsConnected: false,
    }
  }

  try {
    const payload = await getPayload({ config })

    const [settingsDoc, busesRes, facilitiesRes, servicesRes, clientsRes] = await Promise.all([
      payload.findGlobal({ slug: 'site-settings', depth: 1 }).catch(() => null),
      payload.find({ collection: 'buses', sort: 'sortOrder', limit: 20, depth: 1 }).catch(() => null),
      payload
        .find({ collection: 'facilities', sort: 'sortOrder', limit: 20, depth: 1 })
        .catch(() => null),
      payload
        .find({ collection: 'services', sort: 'sortOrder', limit: 20, depth: 0 })
        .catch(() => null),
      payload
        .find({ collection: 'clients', sort: 'sortOrder', limit: 50, depth: 1 })
        .catch(() => null),
    ])

    const settings: SiteSettingsDTO = settingsDoc
      ? {
          whatsappNumber: settingsDoc.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
          whatsappDisplay: settingsDoc.whatsappDisplay || DEFAULT_SITE_SETTINGS.whatsappDisplay,
          primaryPhone: settingsDoc.primaryPhone || DEFAULT_SITE_SETTINGS.primaryPhone,
          email: settingsDoc.email || DEFAULT_SITE_SETTINGS.email,
          defaultWhatsappMessage:
            settingsDoc.defaultWhatsappMessage || DEFAULT_SITE_SETTINGS.defaultWhatsappMessage,
          companyLegalName: settingsDoc.companyLegalName || DEFAULT_SITE_SETTINGS.companyLegalName,
          foundedYear: settingsDoc.foundedYear || DEFAULT_SITE_SETTINGS.foundedYear,
          heroBadge: settingsDoc.heroBadge || DEFAULT_SITE_SETTINGS.heroBadge,
          heroHeadline: settingsDoc.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline,
          heroSubheadline: settingsDoc.heroSubheadline || DEFAULT_SITE_SETTINGS.heroSubheadline,
          heroImageUrl: resolveMediaUrl(
            settingsDoc.heroImage,
            DEFAULT_SITE_SETTINGS.heroImageUrl
          ).url,
          aboutSummary: settingsDoc.aboutSummary || DEFAULT_SITE_SETTINGS.aboutSummary,
          vision: settingsDoc.vision || DEFAULT_SITE_SETTINGS.vision,
          mission: settingsDoc.mission || DEFAULT_SITE_SETTINGS.mission,
          motto: settingsDoc.motto || DEFAULT_SITE_SETTINGS.motto,
          commitments:
            Array.isArray(settingsDoc.commitments) && settingsDoc.commitments.length > 0
              ? settingsDoc.commitments
                  .map((c: { label?: string | null }) => c.label || '')
                  .filter(Boolean)
              : DEFAULT_SITE_SETTINGS.commitments,
          locations:
            Array.isArray(settingsDoc.locations) && settingsDoc.locations.length > 0
              ? settingsDoc.locations.map(
                  (loc: {
                    name?: string | null
                    address?: string | null
                    phones?: string | null
                    fax?: string | null
                    mapsUrl?: string | null
                  }) => ({
                    name: loc.name || '',
                    address: loc.address || '',
                    phones: (loc.phones || '')
                      .split(',')
                      .map((p) => p.trim())
                      .filter(Boolean),
                    fax: loc.fax || undefined,
                    mapsUrl: sanitizeExternalUrl(loc.mapsUrl, 'https://maps.google.com'),
                  })
                )
              : DEFAULT_SITE_SETTINGS.locations,
        }
      : DEFAULT_SITE_SETTINGS

    const buses: BusDTO[] =
      busesRes && busesRes.docs.length > 0
        ? busesRes.docs.map((doc) => {
            const middleFallback = sanitizeImageUrl(
              doc.povFallbackImageUrl,
              '/images/pov-45-middle.jpg'
            )
            const frontFallback = sanitizeImageUrl(
              (doc as { povFrontFallbackUrl?: string | null }).povFrontFallbackUrl,
              middleFallback
            )
            const rearFallback = sanitizeImageUrl(
              (doc as { povRearFallbackUrl?: string | null }).povRearFallbackUrl,
              middleFallback
            )
            const front = resolveMediaUrl(doc.povFrontImage, frontFallback)
            const middle = resolveMediaUrl(doc.povMiddleImage, middleFallback)
            const rear = resolveMediaUrl(doc.povRearImage, rearFallback)
            const exterior = resolveMediaUrl(
              doc.exteriorImage,
              doc.exteriorImageUrl || '/images/hero-bus-dawn.jpg'
            )

            return {
              id: String(doc.id),
              name: doc.name,
              slug: doc.slug,
              category: doc.category === 'medium-bus' ? 'medium-bus' : 'big-bus',
              seatCount: doc.seatCount,
              seatConfigLabel: doc.seatConfigLabel,
              layoutPreset: (doc.layoutPreset as LayoutPreset) || 'big-45-2-2',
              defaultSeatId: doc.defaultSeatId || '3A',
              sortOrder: doc.sortOrder || 1,
              badge: doc.badge || undefined,
              tagline: doc.tagline,
              legroomCm: doc.legroomCm || 82,
              reclineDegree: doc.reclineDegree || 135,
              idealFor: doc.idealFor || 'Wisata Rombongan',
              amenities:
                Array.isArray(doc.amenities) && doc.amenities.length > 0
                  ? doc.amenities
                      .map((a: { label?: string | null }) => a.label || '')
                      .filter(Boolean)
                  : ['AC Dingin', 'Reclining Seat', 'TV & Karaoke', 'Bagasi Luas'],
              exteriorImageUrl: exterior.url,
              povImages: {
                front: front.url,
                middle: middle.url,
                rear: rear.url,
              },
              hasCustomPov:
                front.isCustom ||
                middle.isCustom ||
                rear.isCustom ||
                middleFallback.includes('pov-'),
              whatsappIntro: doc.whatsappIntro || undefined,
            }
          })
        : DEFAULT_BUSES

    const facilities: FacilityDTO[] =
      facilitiesRes && facilitiesRes.docs.length > 0
        ? facilitiesRes.docs.map((doc) => ({
            id: String(doc.id),
            title: doc.title,
            description: doc.description,
            category:
              doc.category === 'safety' || doc.category === 'entertainment'
                ? doc.category
                : 'comfort',
            iconName: doc.iconName || 'armchair',
          }))
        : DEFAULT_FACILITIES

    const services: ServiceDTO[] =
      servicesRes && servicesRes.docs.length > 0
        ? servicesRes.docs.map((doc) => ({
            id: String(doc.id),
            title: doc.title,
            description: doc.description,
            tag: doc.tag || 'Layanan',
          }))
        : DEFAULT_SERVICES

    const clients: ClientDTO[] =
      clientsRes && clientsRes.docs.length > 0
        ? clientsRes.docs.map((doc) => ({
            id: String(doc.id),
            name: doc.name,
            sector:
              doc.sector === 'education' || doc.sector === 'institution'
                ? doc.sector
                : 'corporate',
            featured: Boolean(doc.featured),
          }))
        : DEFAULT_CLIENTS

    return {
      settings,
      buses,
      facilities,
      services,
      clients,
      cmsConnected: true,
    }
  } catch (err) {
    console.warn('Payload CMS local API fallback active:', err)
    return {
      settings: DEFAULT_SITE_SETTINGS,
      buses: DEFAULT_BUSES,
      facilities: DEFAULT_FACILITIES,
      services: DEFAULT_SERVICES,
      clients: DEFAULT_CLIENTS,
      cmsConnected: false,
    }
  }
})
