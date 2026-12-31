import type { CollectionConfig } from 'payload'
import { isAuthenticated } from '../access/roles.ts'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Media / Foto',
    plural: 'Galeri Media',
  },
  admin: {
    group: 'Pengaturan Sistem',
  },
  access: {
    read: () => true,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  upload: {
    staticDir: process.env.VERCEL ? '/tmp/media' : 'media',
    // Strictly allow safe raster formats only — blocks image/svg+xml Stored XSS
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    imageSizes: [
      {
        name: 'thumbnail',
        width: 480,
        height: 320,
        position: 'centre',
      },
      {
        name: 'card',
        width: 960,
        height: 600,
        position: 'centre',
      },
      {
        name: 'pov',
        width: 1920,
        height: undefined,
        position: 'centre',
      },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    {
      name: 'alt',
      label: 'Teks Alternatif (SEO & Aksesibilitas)',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      label: 'Keterangan Singkat',
      type: 'text',
    },
  ],
}
