/**
 * Client-only providers mounted in the root layout. Hydrates the
 * theme class on <html> and initializes Lenis for smooth scrolling.
 */

'use client'

import type { ReactNode } from 'react'
import { useLenis } from '../hooks/useLenis'
import { useTheme } from '../hooks/useTheme'

export function Providers({ children }: { children: ReactNode }) {
  useTheme()
  useLenis()
  return <>{children}</>
}
