/**
 * Root layout. Mounts global styles and renders the client-only
 * Providers tree. We deliberately don't use `next/font/google` here —
 * Google Fonts is fetched at build time and breaks in networks
 * without access to fonts.googleapis.com. Body/serif fonts come from
 * a system stack in `styles/globals.css`.
 */

import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../styles/globals.css'
import { STRINGS } from '../lib/strings'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: STRINGS.meta.title,
  description: STRINGS.meta.description,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
