import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload({
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
})
