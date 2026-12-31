import type { Access, FieldAccess } from 'payload'

type RoleUser = {
  id?: string | number
  role?: string | null
} | null | undefined

export const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

export const isAdmin: Access = ({ req: { user } }) => {
  const u = user as RoleUser
  return Boolean(u && u.role === 'admin')
}

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  const u = user as RoleUser
  if (!u) return false
  if (u.role === 'admin') return true
  return {
    id: {
      equals: u.id,
    },
  }
}

export const isAdminField: FieldAccess = ({ req: { user } }) => {
  const u = user as RoleUser
  return Boolean(u && u.role === 'admin')
}

/**
 * Safely revalidates the homepage cache whenever an admin edits content in Payload CMS.
 * Dynamically imports next/cache.js so CLI scripts (seed / generate:types) work cleanly under Node ESM.
 */
export function revalidateHomepageSafely(): void {
  void import('next/cache.js')
    .then(({ revalidatePath }) => {
      try {
        revalidatePath('/', 'layout')
      } catch {
        // Running outside Next.js server request context
      }
    })
    .catch(() => {
      // Ignored outside Next.js runtime
    })
}
