import type { CollectionConfig } from 'payload'
import { isAuthenticated, revalidateHomepageSafely } from '../access/roles.ts'

export const Clients: CollectionConfig = {
  slug: 'clients',
  labels: {
    singular: 'Klien',
    plural: 'Daftar Klien',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'sector', 'featured', 'sortOrder'],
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
    afterChange: [() => revalidateHomepageSafely()],
    afterDelete: [() => revalidateHomepageSafely()],
  },
  fields: [
    {
      name: 'name',
      label: 'Nama Perusahaan / Sekolah / Institusi',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sector',
          label: 'Sektor',
          type: 'select',
          defaultValue: 'corporate',
          options: [
            { label: 'Korporat & Industri', value: 'corporate' },
            { label: 'Sekolah & Universitas', value: 'education' },
            { label: 'Institusi & Hospitality', value: 'institution' },
          ],
        },
        {
          name: 'featured',
          label: 'Tampilkan di Strip Utama',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'sortOrder',
          label: 'Urutan',
          type: 'number',
          defaultValue: 1,
        },
      ],
    },
    {
      name: 'logo',
      label: 'Logo Klien (Opsional)',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
