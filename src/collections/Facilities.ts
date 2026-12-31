import type { CollectionConfig } from 'payload'
import { isAuthenticated, revalidateHomepageSafely } from '../access/roles.ts'

export const Facilities: CollectionConfig = {
  slug: 'facilities',
  labels: {
    singular: 'Fasilitas',
    plural: 'Fasilitas Kabin & Keselamatan',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'sortOrder'],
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
      label: 'Nama Fasilitas',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      label: 'Deskripsi Singkat',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'Kategori',
          type: 'select',
          defaultValue: 'comfort',
          options: [
            { label: 'Kenyamanan Kabin', value: 'comfort' },
            { label: 'Hiburan & Audio', value: 'entertainment' },
            { label: 'Standar Keselamatan', value: 'safety' },
          ],
        },
        {
          name: 'iconName',
          label: 'Ikon UI',
          type: 'select',
          defaultValue: 'armchair',
          options: [
            { label: 'Kursi / Interior (Armchair)', value: 'armchair' },
            { label: 'TV & Karaoke (Tv)', value: 'tv' },
            { label: 'AC & Exhaust (Wind)', value: 'wind' },
            { label: 'Dispenser / Air (Coffee)', value: 'coffee' },
            { label: 'Bagasi Luas (Briefcase)', value: 'briefcase' },
            { label: 'Pintu Darurat (DoorOpen)', value: 'door-open' },
            { label: 'APAR (Flame)', value: 'flame' },
            { label: 'Pemecah Kaca (ShieldAlert)', value: 'shield-alert' },
          ],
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
      name: 'photo',
      label: 'Foto Fasilitas (Opsional)',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
