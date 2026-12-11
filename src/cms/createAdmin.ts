import { getPayload } from 'payload'
import config from '../payload.config'

const email = process.env.CMS_ADMIN_EMAIL
const password = process.env.CMS_ADMIN_PASSWORD
if (!email || !password || password.length < 16) {
  throw new Error('Provide CMS_ADMIN_EMAIL and a private password of at least 16 characters in the process environment.')
}

const payload = await getPayload({ config })
try {
  const users = await payload.count({ collection: 'users' })
  if (users.totalDocs) {
    throw new Error('An administrator already exists. Use the authenticated dashboard to manage users.')
  }
  await payload.create({ collection: 'users', data: { email, password }, overrideAccess: true })
  console.log('First Payload administrator created.')
} finally {
  await payload.destroy()
}
