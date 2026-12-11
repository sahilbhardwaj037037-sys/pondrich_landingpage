import { pathToFileURL } from 'node:url'

const cli = process.argv[2]
if (!cli) throw new Error('Provide the installed Netlify CLI entry file.')

const secretKeys = ['DATABASE_URL', 'PAYLOAD_SECRET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY']
const runtimeKeys = [
  'APP_URL', 'DATABASE_CA_BASE64', 'S3_ENDPOINT', 'S3_REGION', 'S3_BUCKET',
  'AWS_LAMBDA_JS_RUNTIME', 'PONDRICH_LOCK_REGISTRATION',
]
const required = ['NETLIFY_AUTH_TOKEN', 'NETLIFY_SITE_ID', ...secretKeys, ...runtimeKeys]
const missing = required.filter(key => !process.env[key])
if (missing.length) throw new Error(`Missing deployment settings: ${missing.join(', ')}`)

const flags = [
  ...secretKeys.flatMap(key => ['--secret-env', `${key}=${process.env[key]}`]),
  ...runtimeKeys.flatMap(key => ['--env', `${key}=${process.env[key]}`]),
]
const revision = process.env.GITHUB_SHA?.slice(0, 12) || 'manual'
// Supply the CLI's deploy-level secrets in process, without putting them in shell arguments.
process.argv.splice(1, process.argv.length - 1, cli,
  'deploy', '--prod', '--context', 'production', '--site', process.env.NETLIFY_SITE_ID,
  '--message', `Deploy Pondrich ${revision}`, ...flags)
await import(pathToFileURL(cli).href)
