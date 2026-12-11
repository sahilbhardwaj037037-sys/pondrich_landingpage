import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload({
  devIndicators: false,
  // A CLI deploy can build on macOS while the Netlify function runs on Linux.
  outputFileTracingIncludes: {
    '/*': [
      './node_modules/@img/sharp-linux-x64/**/*',
      './node_modules/@img/sharp-libvips-linux-x64/**/*',
    ],
  },
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
})
