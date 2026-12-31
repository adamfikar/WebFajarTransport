import type { CollectionConfig } from 'payload'
import { isAuthenticated, revalidateHomepageSafely } from '../access/roles.ts'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: {
    singular: 'Layanan',
    plural: 'Layanan (Melayani)',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'tag', 'sortOrder'],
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
      name: 'title',
      label: 'Nama Layanan',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      label: 'Penjelasan Singkat',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tag',
          label: 'Kategori Layanan',
          type: 'text',
          admin: {
            placeholder: 'Wisata / Korporat / Pendidikan / Religi',
          },
        },
        {
          name: 'sortOrder',
          label: 'Urutan',
          type: 'number',
          defaultValue: 1,
        },
      ],
    },
  ],
}
