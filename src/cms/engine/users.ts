import type { CollectionConfig } from 'payload'
import { adminOnly, isAdmin } from './access'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60 * 1000 },
  admin: { useAsTitle: 'email' },
  access: {
    admin: ({ req }) => isAdmin(req.user),
    create: adminOnly,
    read: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [],
}
