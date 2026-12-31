import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf } from '../access/roles.ts'

const isProduction = process.env.NODE_ENV === 'production'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Admin User',
    plural: 'Admin Users',
  },
  admin: {
    useAsTitle: 'email',
    group: 'Pengaturan Sistem',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000, // 10 menit lockout anti brute-force
    cookies: {
      secure: isProduction,
      sameSite: 'Lax',
    },
  },
  access: {
    read: isAdminOrSelf,
    create: isAdmin,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'fullName',
      label: 'Nama Lengkap',
      type: 'text',
    },
    {
      name: 'role',
      label: 'Peran',
      type: 'select',
      defaultValue: 'admin',
      required: true,
      access: {
        create: isAdminField,
        update: isAdminField,
      },
      options: [
        { label: 'Super Admin', value: 'admin' },
        { label: 'Tim Marketing / Editor', value: 'editor' },
      ],
    },
  ],
}
