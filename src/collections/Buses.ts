import type { CollectionConfig } from 'payload'
import { isAuthenticated, revalidateHomepageSafely } from '../access/roles.ts'
import { validateSafeImageUrl } from '../lib/sanitizeUrl.ts'

export const Buses: CollectionConfig = {
  slug: 'buses',
  labels: {
    singular: 'Armada Bus',
    plural: 'Jenis Bus & Denah Kursi',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'seatCount', 'seatConfigLabel', 'sortOrder'],
    group: 'Konten Website',
  },
  defaultSort: 'sortOrder',
  access: {
    read: () => true,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  hooks: {
    afterChange: [
      () => {
        revalidateHomepageSafely()
      },
    ],
    afterDelete: [
      () => {
        revalidateHomepageSafely()
      },
    ],
  },
  fields: [
    {
      name: 'name',
      label: 'Nama Armada',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'Contoh: Big Bus 45 Seat',
      },
    },
    {
      name: 'slug',
      label: 'Slug URL (untuk Deep-Link Share WA)',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        placeholder: 'contoh: big-bus-45',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'Kategori Bus',
          type: 'select',
          required: true,
          defaultValue: 'big-bus',
          options: [
            { label: 'Big Bus | Bus Besar', value: 'big-bus' },
            { label: 'Medium Bus | Bus Kecil', value: 'medium-bus' },
          ],
        },
        {
          name: 'seatCount',
          label: 'Total Kursi',
          type: 'number',
          required: true,
          min: 10,
          max: 70,
        },
        {
          name: 'seatConfigLabel',
          label: 'Konfigurasi Kursi',
          type: 'text',
          required: true,
          admin: {
            placeholder: '2-2 atau 2-3',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'layoutPreset',
          label: 'Template Denah Interaktif',
          type: 'select',
          required: true,
          defaultValue: 'big-45-2-2',
          options: [
            { label: 'Big Bus 60 Seat (2-3 · 11/10 Baris + 6 Belakang)', value: 'big-60-2-3' },
            { label: 'Big Bus 45 Seat (2-2 · 11/9 Baris + 5 Belakang)', value: 'big-45-2-2' },
            { label: 'Medium Bus 29 Seat (2-2 · 6/6 Baris + 5 Belakang)', value: 'medium-29-2-2' },
          ],
        },
        {
          name: 'defaultSeatId',
          label: 'Kursi Default saat Halaman Dibuka',
          type: 'text',
          defaultValue: '3A',
        },
        {
          name: 'sortOrder',
          label: 'Urutan Tampil',
          type: 'number',
          defaultValue: 1,
        },
      ],
    },
    {
      name: 'badge',
      label: 'Label Unggulan (Opsional)',
      type: 'text',
      admin: {
        placeholder: 'Contoh: Paling Favorit Rombongan',
      },
    },
    {
      name: 'tagline',
      label: 'Ringkasan Singkat',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'legroomCm',
          label: 'Jarak Kaki / Legroom (cm)',
          type: 'number',
          defaultValue: 82,
        },
        {
          name: 'reclineDegree',
          label: 'Sudut Reclining (°)',
          type: 'number',
          defaultValue: 135,
        },
        {
          name: 'idealFor',
          label: 'Cocok Untuk',
          type: 'text',
          admin: {
            placeholder: 'Study Tour, Outing Perusahaan, Wisata Keluarga',
          },
        },
      ],
    },
    {
      name: 'amenities',
      label: 'Fasilitas Utama pada Bus Ini',
      type: 'array',
      fields: [
        {
          name: 'label',
          label: 'Nama Fasilitas',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'exteriorImage',
      label: 'Foto Eksterior Bus (Upload di Media)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'exteriorImageUrl',
      label: 'URL Foto Eksterior Fallback (Opsional)',
      type: 'text',
      defaultValue: '/images/hero-bus-dawn.jpg',
      validate: validateSafeImageUrl,
    },
    {
      type: 'collapsible',
      label: 'Foto POV Kabin 360° / Wide per Zona Kursi',
      admin: {
        initCollapsed: false,
        description:
          'Mendukung foto panorama 360° Equirectangular (rasio 2:1 dari AI 360° / kamera Insta360) maupun foto wide 16:9. Sistem otomatis mengaktifkan 3D Sphere 360° penuh jika rasio gambar >= 2:1.',
      },
      fields: [
        {
          name: 'povFrontImage',
          label: 'Foto POV Zona Depan (Baris 1–4)',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'povMiddleImage',
          label: 'Foto POV Zona Tengah (Baris 5–8)',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'povRearImage',
          label: 'Foto POV Zona Belakang (Baris 9–Akhir)',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'povFrontFallbackUrl',
          label: 'URL Foto POV Zona Depan (Fallback)',
          type: 'text',
          validate: validateSafeImageUrl,
        },
        {
          name: 'povFallbackImageUrl',
          label: 'URL Foto POV Zona Tengah / Utama (Fallback)',
          type: 'text',
          defaultValue: '/images/pov-45-middle.jpg',
          validate: validateSafeImageUrl,
        },
        {
          name: 'povRearFallbackUrl',
          label: 'URL Foto POV Zona Belakang (Fallback)',
          type: 'text',
          validate: validateSafeImageUrl,
        },
      ],
    },
    {
      name: 'whatsappIntro',
      label: 'Pesan Khusus WhatsApp (Opsional)',
      type: 'text',
      admin: {
        description: 'Kosongkan untuk memakai template otomatis dari Pengaturan Situs.',
      },
    },
  ],
}
