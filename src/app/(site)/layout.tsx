import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { brandDefaults } from '@/site/defaults'
import './site.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || 'http://localhost:3002'),
  title: brandDefaults.seoTitle,
  description: brandDefaults.seoDescription,
  icons: { icon: '/brand/icon.png' },
}

export const viewport: Viewport = { viewportFit: 'cover' }

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
