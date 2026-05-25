/**
 * Theme hook. Resolves to system preference on first paint, allows
 * manual override stored under `golf-theme`, and toggles the `dark`
 * class on <html> for Tailwind dark mode.
 */

'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Theme } from '../lib/types'

const STORAGE_KEY = 'golf-theme'

function readInitial(): Theme {
  if (typeof window === 'undefined') return 'light'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme(): {
  theme: Theme
  toggleTheme: () => void
} {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    setTheme(readInitial())
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
    window.localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, toggleTheme }
}
