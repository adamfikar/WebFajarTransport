import type { GlobalConfig } from 'payload'
import { isAuthenticated, revalidateHomepageSafely } from '../access/roles.ts'
import { validateSafeExternalUrl, validateWhatsAppPhone } from '../lib/sanitizeUrl.ts'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Pengaturan Situs & WhatsApp',
  admin: {
    group: 'Pengaturan Global',
  },
  access: {
    read: () => true,
    update: isAuthenticated,
  },
  hooks: {
    afterChange: [() => revalidateHomepageSafely()],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'WhatsApp & Kontak Utama',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'whatsappNumber',
                  label: 'Nomor WhatsApp Marketing (Format 628...)',
                  type: 'text',
                  required: true,
                  defaultValue: '6281116006645',
                  validate: validateWhatsAppPhone,
                  admin: {
                    description: 'Masukkan tanpa tanda +, spasi, atau 0 di depan. Contoh: 6281234567890',
                  },
                },
                {
                  name: 'whatsappDisplay',
                  label: 'Label Jam Layanan WA',
                  type: 'text',
                  defaultValue: 'Fast Response • Senin–Minggu 08:00–21:00 WIB',
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'primaryPhone',
                  label: 'Nomor Telepon Utama (Head Office)',
                  type: 'text',
                  defaultValue: '+62-21-6006645',
                },
                {
                  name: 'email',
                  label: 'Email Pemasaran',
                  type: 'email',
                  defaultValue: 'marketing@fajartransport.com',
                },
              ],
            },
            {
              name: 'defaultWhatsappMessage',
              label: 'Template Pesan WhatsApp Umum',
              type: 'textarea',
              defaultValue:
                'Halo Fajar Transport, saya ingin menanyakan ketersediaan armada dan penawaran sewa bus pariwisata.',
            },
          ],
        },
        {
          label: 'Hero & Identitas Brand',
          fields: [
            {
              name: 'companyLegalName',
              label: 'Nama Resmi Perusahaan',
              type: 'text',
              defaultValue: 'PT. FajarCemerlang BinaKharisma',
            },
            {
              name: 'foundedYear',
              label: 'Tahun Berdiri',
              type: 'number',
              defaultValue: 1990,
            },
            {
              name: 'heroBadge',
              label: 'Badge Atas Hero',
              type: 'text',
              defaultValue: 'SEJAK 1990 • 35+ TAHUN SAHABAT PERJALANAN ANDA',
            },
            {
              name: 'heroHeadline',
              label: 'Headline Utama Hero',
              type: 'text',
              defaultValue: 'Sewa Bus Pariwisata Terpercaya Sejak 1990.',
            },
            {
              name: 'heroSubheadline',
              label: 'Subheadline Hero',
              type: 'textarea',
              defaultValue:
                'Cek denah kursi Big Bus 60 & 45 Seat hingga Medium Bus 29 Seat, rasakan POV penumpang secara langsung, lalu konsultasi cepat via WhatsApp.',
            },
            {
              name: 'heroImage',
              label: 'Foto Banner Hero (Opsional, Upload Media)',
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
        {
          label: 'Tentang Kami (Visi, Misi, Moto)',
          fields: [
            {
              name: 'aboutSummary',
              label: 'Cerita Singkat Perusahaan',
              type: 'textarea',
              defaultValue:
                'Direncanakan sejak 1987 dan resmi berdiri pada Oktober 1990 oleh Bapak Freddy Halim sebagai Fajar Tour dengan 10 karyawan, kini PT. FajarCemerlang BinaKharisma (Fajar Transport) berkembang bersama sekitar 100 tenaga profesional dan pengemudi berpengalaman melayani rombongan perusahaan, sekolah, dan wisata keluarga di seluruh Indonesia.',
            },
            {
              name: 'vision',
              label: 'Visi',
              type: 'textarea',
              defaultValue:
                'Menjadi penyedia pilihan utama untuk pelayanan dan solusi transportasi pariwisata bagi setiap pelanggan kami.',
            },
            {
              name: 'mission',
              label: 'Misi',
              type: 'textarea',
              defaultValue:
                'Membangun kerja sama yang harmonis antara pelanggan, karyawan, dan manajemen untuk tercapainya kepuasan bersama melalui sarana transportasi yang aman, nyaman, berkualitas, dan terjangkau.',
            },
            {
              name: 'motto',
              label: 'Moto',
              type: 'text',
              defaultValue: 'Sekali dikenal, tetap dikenang...',
            },
            {
              name: 'commitments',
              label: '5 Komitmen Pelayanan',
              type: 'array',
              fields: [
                {
                  name: 'label',
                  label: 'Komitmen',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'Kantor Pusat & Pool Bus',
          fields: [
            {
              name: 'locations',
              label: 'Daftar Lokasi Kantor & Pool',
              type: 'array',
              fields: [
                {
                  name: 'name',
                  label: 'Nama Lokasi',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'address',
                  label: 'Alamat Lengkap',
                  type: 'textarea',
                  required: true,
                },
                {
                  name: 'phones',
                  label: 'Nomor Telepon (pisahkan dengan koma)',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'fax',
                  label: 'Fax (Opsional)',
                  type: 'text',
                },
                {
                  name: 'mapsUrl',
                  label: 'Link Google Maps',
                  type: 'text',
                  validate: validateSafeExternalUrl,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
