import { createHash } from 'node:crypto'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

const [source, flag] = process.argv.slice(2)
if (!source || (flag && flag !== '--apply')) {
  throw new Error('Usage: npm run db:media -- /path/to/uploads [--apply]')
}

const mimeTypes = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif',
  mp4: 'video/mp4', webm: 'video/webm',
}
const mediaRoot = resolve(source)

async function list(folder, prefix) {
  const items = await readdir(folder, { withFileTypes: true })
  return Promise.all(items.filter((item) => item.isFile() && !item.name.startsWith('.')).map(async (item) => {
    const path = join(folder, item.name)
    const { size } = await stat(path)
    const type = mimeTypes[item.name.split('.').at(-1)?.toLowerCase()]
    if (!type || size > 50_000_000) throw new Error(`Unsupported file or file over 50 MB: ${path}`)
    return { key: `${prefix}/${item.name}`, path, size, type }
  }))
}

const films = await list(join(mediaRoot, 'films'), 'films').catch((error) => {
  if (error.code === 'ENOENT') return []
  throw error
})
const files = [...await list(mediaRoot, 'media'), ...films]
const total = files.reduce((sum, file) => sum + file.size, 0)
if (!files.length) throw new Error('The upload directory contains no media.')
if (total > 1_000_000_000) throw new Error('The source files exceed 1 GB. Audit the destination quota before uploading.')
console.log(`${files.length} files, ${total.toLocaleString('en-US')} bytes`)

if (flag === '--apply') {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env
  if (!(S3_ENDPOINT && S3_REGION && S3_BUCKET && S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY)) {
    throw new Error('Set the five S3 variables in the current environment.')
  }
  const client = new S3Client({
    endpoint: S3_ENDPOINT, region: S3_REGION, forcePathStyle: true,
    credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
    requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED',
  })
  const head = async (key) => {
    try {
      return await client.send(new HeadObjectCommand({ Bucket: S3_BUCKET, Key: key }))
    } catch (error) {
      if (error.$metadata?.httpStatusCode === 404) return null
      throw error
    }
  }
  try {
    for (const file of files) {
      const bytes = await readFile(file.path)
      const checksum = createHash('sha256').update(bytes).digest('hex')
      const existing = await head(file.key)
      if (!existing) {
        await client.send(new PutObjectCommand({
          Bucket: S3_BUCKET, Key: file.key, Body: bytes, ContentType: file.type, IfNoneMatch: '*',
        }))
      }
      const stored = await client.send(new GetObjectCommand({ Bucket: S3_BUCKET, Key: file.key }))
      const hash = createHash('sha256')
      for await (const chunk of stored.Body) hash.update(chunk)
      if (hash.digest('hex') !== checksum || stored.ContentLength !== bytes.length) {
        throw new Error(`Destination verification failed for ${file.key}. Existing files were preserved.`)
      }
    }
    console.log('All files verified in the private bucket.')
  } finally {
    client.destroy()
  }
}
