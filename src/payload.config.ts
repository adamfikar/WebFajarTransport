import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import sharp from 'sharp'

import { Users } from './collections/Users.ts'
import { Media } from './collections/Media.ts'
import { Buses } from './collections/Buses.ts'
import { Facilities } from './collections/Facilities.ts'
import { Services } from './collections/Services.ts'
import { Clients } from './collections/Clients.ts'
import { SiteSettings } from './globals/SiteSettings.ts'
import { migrations } from './migrations/index.ts'
import { seedFajarDataIfEmpty } from './seed/seedFajarData.ts'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseUri =
  process.env.DATABASE_URI ||
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  'file:./data/fajar-transport.db'
const isPostgres =
  databaseUri.startsWith('postgres://') || databaseUri.startsWith('postgresql://')

const isProductionRuntime =
  process.env.NODE_ENV === 'production' &&
  process.env.NEXT_PHASE !== 'phase-production-build'

const rawSecret = process.env.PAYLOAD_SECRET || ''
if (
  isProductionRuntime &&
  (!rawSecret ||
    rawSecret.length < 24 ||
    rawSecret.includes('change-me') ||
    rawSecret.includes('placeholder') ||
    rawSecret.includes('ganti'))
) {
  throw new Error(
    'SECURITY ERROR: PAYLOAD_SECRET wajib diisi minimal 24 karakter acak pada mode production (VPS / Vercel).'
  )
}

const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : ''
const vercelPreviewUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : ''
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || vercelProdUrl || vercelPreviewUrl || 'http://localhost:3000'
const allowedOrigins = Array.from(
  new Set(
    [
      siteUrl,
      vercelProdUrl,
      vercelPreviewUrl,
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ].filter(Boolean)
  )
)

export default buildConfig({
  serverURL: siteUrl,
  cors: allowedOrigins,
  csrf: allowedOrigins,
  admin: {
    user: Users.slug,
    theme: 'light',
    meta: {
      titleSuffix: ' — Fajar Transport CMS',
    },
    components: {
      graphics: {
        Logo: './components/payload/AdminLogo#AdminLogo',
        Icon: './components/payload/AdminIcon#AdminIcon',
      },
      beforeNavLinks: ['./components/payload/SidebarBrand#SidebarBrand'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  upload: {
    limits: {
      fileSize: 10 * 1024 * 1024, // Maks 10 MB per upload untuk mencegah disk exhaustion di VPS
    },
  },
  collections: [Buses, Services, Facilities, Clients, Media, Users],
  globals: [SiteSettings],
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: true,
    }),
  ],
  editor: lexicalEditor(),
  secret: rawSecret || 'fajar-transport-local-dev-secret-key-2026',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: isPostgres
    ? postgresAdapter({
        pool: {
          connectionString: databaseUri,
        },
        prodMigrations: migrations,
        push: process.env.PAYLOAD_DB_PUSH !== 'false',
      })
    : sqliteAdapter({
        client: {
          url: databaseUri,
        },
        push: true,
      }),
  onInit: async (payload) => {
    if (isPostgres && process.env.NEXT_PHASE !== 'phase-production-build') {
      try {
        await seedFajarDataIfEmpty(payload)
      } catch (err) {
        payload.logger.warn({ err, msg: 'Initial auto-seed skipped or deferred' })
      }
    }
  },
  sharp,
})
