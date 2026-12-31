import type { Payload } from 'payload'
import {
  DEFAULT_BUSES,
  DEFAULT_CLIENTS,
  DEFAULT_FACILITIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from './defaultData.ts'

/**
 * Idempotent initial seed for fresh Postgres databases (e.g. Neon on Vercel or fresh VPS Postgres).
 * Safe to invoke from Payload `onInit`: only populates empty collections and never overwrites edited CMS data.
 */
export async function seedFajarDataIfEmpty(payload: Payload): Promise<void> {
  const existingBuses = await payload.find({ collection: 'buses', limit: 1 })
  if (existingBuses.totalDocs === 0) {
    // Seed Global SiteSettings first
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
        whatsappDisplay: DEFAULT_SITE_SETTINGS.whatsappDisplay,
        primaryPhone: DEFAULT_SITE_SETTINGS.primaryPhone,
        email: DEFAULT_SITE_SETTINGS.email,
        defaultWhatsappMessage: DEFAULT_SITE_SETTINGS.defaultWhatsappMessage,
        companyLegalName: DEFAULT_SITE_SETTINGS.companyLegalName,
        foundedYear: DEFAULT_SITE_SETTINGS.foundedYear,
        heroBadge: DEFAULT_SITE_SETTINGS.heroBadge,
        heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
        heroSubheadline: DEFAULT_SITE_SETTINGS.heroSubheadline,
        aboutSummary: DEFAULT_SITE_SETTINGS.aboutSummary,
        vision: DEFAULT_SITE_SETTINGS.vision,
        mission: DEFAULT_SITE_SETTINGS.mission,
        motto: DEFAULT_SITE_SETTINGS.motto,
        commitments: DEFAULT_SITE_SETTINGS.commitments.map((label) => ({ label })),
        locations: DEFAULT_SITE_SETTINGS.locations.map((loc) => ({
          name: loc.name,
          address: loc.address,
          phones: loc.phones.join(', '),
          fax: loc.fax || '',
          mapsUrl: loc.mapsUrl,
        })),
      },
    })

    for (const bus of DEFAULT_BUSES) {
      try {
        await payload.create({
          collection: 'buses',
          data: {
            name: bus.name,
            slug: bus.slug,
            category: bus.category,
            seatCount: bus.seatCount,
            seatConfigLabel: bus.seatConfigLabel,
            layoutPreset: bus.layoutPreset,
            defaultSeatId: bus.defaultSeatId,
            sortOrder: bus.sortOrder,
            badge: bus.badge,
            tagline: bus.tagline,
            legroomCm: bus.legroomCm,
            reclineDegree: bus.reclineDegree,
            idealFor: bus.idealFor,
            amenities: bus.amenities.map((label) => ({ label })),
            exteriorImageUrl: bus.exteriorImageUrl,
            povFrontFallbackUrl: bus.povImages.front,
            povFallbackImageUrl: bus.povImages.middle,
            povRearFallbackUrl: bus.povImages.rear,
          },
        })
      } catch {
        // Ignore concurrent duplicate slug insert on cold start race
      }
    }
  }

  const existingFacilities = await payload.find({ collection: 'facilities', limit: 1 })
  if (existingFacilities.totalDocs === 0) {
    for (let i = 0; i < DEFAULT_FACILITIES.length; i++) {
      const f = DEFAULT_FACILITIES[i]
      await payload.create({
        collection: 'facilities',
        data: {
          title: f.title,
          description: f.description,
          category: f.category,
          iconName: f.iconName as
            | 'armchair'
            | 'tv'
            | 'wind'
            | 'coffee'
            | 'briefcase'
            | 'door-open'
            | 'flame'
            | 'shield-alert',
          sortOrder: i + 1,
        },
      })
    }
  }

  const existingServices = await payload.find({ collection: 'services', limit: 1 })
  if (existingServices.totalDocs === 0) {
    for (let i = 0; i < DEFAULT_SERVICES.length; i++) {
      const s = DEFAULT_SERVICES[i]
      await payload.create({
        collection: 'services',
        data: {
          title: s.title,
          description: s.description,
          tag: s.tag,
          sortOrder: i + 1,
        },
      })
    }
  }

  const existingClients = await payload.find({ collection: 'clients', limit: 1 })
  if (existingClients.totalDocs === 0) {
    for (let i = 0; i < DEFAULT_CLIENTS.length; i++) {
      const c = DEFAULT_CLIENTS[i]
      await payload.create({
        collection: 'clients',
        data: {
          name: c.name,
          sector: c.sector,
          featured: c.featured,
          sortOrder: i + 1,
        },
      })
    }
  }
}
