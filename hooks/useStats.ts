/**
 * Persistent player stats. Hydrates from localStorage on mount and
 * writes back whenever stats change. Updater functions are kept pure
 * so React 18 StrictMode's double-invoke won't double-count anything;
 * the localStorage write happens inside an effect.
 */

'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Stats } from '../lib/types'

const STORAGE_KEY = 'golf-stats'

const EMPTY: Stats = {
  holesPlayed: 0,
  roundsPlayed: 0,
  bestRoundStrokes: null,
  lastPlayedAt: null,
}

function parseStats(raw: string | null): Stats {
  if (!raw) return EMPTY
  try {
    const parsed = JSON.parse(raw) as Partial<Stats>
    return {
      holesPlayed: typeof parsed.holesPlayed === 'number' ? parsed.holesPlayed : 0,
      roundsPlayed: typeof parsed.roundsPlayed === 'number' ? parsed.roundsPlayed : 0,
      bestRoundStrokes:
        typeof parsed.bestRoundStrokes === 'number' ? parsed.bestRoundStrokes : null,
      lastPlayedAt: typeof parsed.lastPlayedAt === 'string' ? parsed.lastPlayedAt : null,
    }
  } catch {
    return EMPTY
  }
}

export function useStats(): {
  stats: Stats
  hydrated: boolean
  recordHole: () => void
  recordRound: (totalStrokes: number) => void
  reset: () => void
} {
  const [stats, setStats] = useState<Stats>(EMPTY)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setStats(parseStats(window.localStorage.getItem(STORAGE_KEY)))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
    } catch {
      // localStorage may be unavailable (privacy mode); fail silently.
    }
  }, [stats, hydrated])

  const recordHole = useCallback(() => {
    setStats((prev) => ({
      ...prev,
      holesPlayed: prev.holesPlayed + 1,
      lastPlayedAt: new Date().toISOString(),
    }))
  }, [])

  const recordRound = useCallback((totalStrokes: number) => {
    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      bestRoundStrokes:
        prev.bestRoundStrokes === null
          ? totalStrokes
          : Math.min(prev.bestRoundStrokes, totalStrokes),
      lastPlayedAt: new Date().toISOString(),
    }))
  }, [])

  const reset = useCallback(() => setStats(EMPTY), [])

  return { stats, hydrated, recordHole, recordRound, reset }
}
