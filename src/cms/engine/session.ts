import 'server-only'
import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import { isAdmin } from './access'

export async function adminSession() {
  const payload = await getPayload({ config })
  const requestHeaders = await headers()
  const { user } = await payload.auth({ headers: requestHeaders })
  return isAdmin(user) && user ? { payload, user, requestHeaders } : null
}
