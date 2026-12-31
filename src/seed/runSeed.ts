import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from '../payload.config.ts'
import {
  DEFAULT_BUSES,
  DEFAULT_CLIENTS,
  DEFAULT_FACILITIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from './defaultData.ts'

function loadLocalEnv() {
  for (const filename of ['.env.local', '.env']) {
    const envPath = path.resolve(process.cwd(), filename)
    if (!fs.existsSync(envPath)) continue
    const content = fs.readFileSync(envPath, 'utf-8')
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIndex = trimmed.indexOf('=')
      if (eqIndex === -1) continue
      const key = trimmed.slice(0, eqIndex).trim()
      const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) {
        process.env[key] = val
      }
    }
  }
}

async function seed() {
  loadLocalEnv()
  const payload = await getPayload({ config })

  console.log('Memulai seed data Fajar Transport ke Payload CMS 3.0...')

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
  console.log('✓ Global SiteSettings terisi')

  const existingBuses = await payload.find({ collection: 'buses', limit: 1 })
  if (existingBuses.totalDocs === 0) {
    for (const bus of DEFAULT_BUSES) {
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
    }
    console.log(`✓ ${DEFAULT_BUSES.length} armada bus berhasil ditambahkan`)
  } else {
    // Sync 360° panorama fallback URLs onto existing bus records cleanly
    for (const bus of DEFAULT_BUSES) {
      const found = await payload.find({
        collection: 'buses',
        where: { slug: { equals: bus.slug } },
        limit: 1,
      })
      if (found.docs[0]) {
        await payload.update({
          collection: 'buses',
          id: found.docs[0].id,
          data: {
            povFrontFallbackUrl: bus.povImages.front,
            povFallbackImageUrl: bus.povImages.middle,
            povRearFallbackUrl: bus.povImages.rear,
          },
        })
      }
    }
    console.log('✓ URL foto POV 360° armada berhasil diperbarui')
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
    console.log(`✓ ${DEFAULT_FACILITIES.length} fasilitas berhasil ditambahkan`)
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
    console.log(`✓ ${DEFAULT_SERVICES.length} layanan berhasil ditambahkan`)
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
    console.log(`✓ ${DEFAULT_CLIENTS.length} klien berhasil ditambahkan`)
  }

  console.log('Seed selesai! Buka /admin untuk mengelola konten Fajar Transport.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed gagal:', err)
  process.exit(1)
})
