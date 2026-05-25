/**
 * Persists the in-flight round so a refresh resumes at the same hole.
 * We persist after each hole transition (level just sunk → next index)
 * and clear on round completion / explicit reset. Mid-hole stroke
 * counts are intentionally not persisted; that hole replays from zero.
 *
 * Same StrictMode-safe pattern as `useStats`: updaters stay pure, the
 * write happens in a `useEffect` gated on `hydrated`.
 */

'use client'

import { useCallback, useEffect, useState } from 'react'
import { LEVEL_COUNT } from '../lib/levels'
import type { RoundProgress } from '../lib/types'

const STORAGE_KEY = 'golf-round'

const EMPTY: RoundProgress = { levelIndex: 0, totalStrokes: 0 }

function parseProgress(raw: string | null): RoundProgress {
  if (!raw) return EMPTY
  try {
    const p = JSON.parse(raw) as Partial<RoundProgress>
    const rawIndex = typeof p.levelIndex === 'number' ? p.levelIndex : 0
    const levelIndex = Math.max(0, Math.min(LEVEL_COUNT - 1, Math.floor(rawIndex)))
    const totalStrokes =
      typeof p.totalStrokes === 'number' && p.totalStrokes >= 0 ? Math.floor(p.totalStrokes) : 0
    return { levelIndex, totalStrokes }
  } catch {
    return EMPTY
  }
}

export function useRoundProgress(): {
  progress: RoundProgress
  hydrated: boolean
  saveProgress: (next: RoundProgress) => void
  clearProgress: () => void
} {
  const [progress, setProgress] = useState<RoundProgress>(EMPTY)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setProgress(parseProgress(window.localStorage.getItem(STORAGE_KEY)))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Privacy / storage-full / SSR: skip persistence quietly.
    }
  }, [progress, hydrated])

  const saveProgress = useCallback((next: RoundProgress) => {
    setProgress({
      levelIndex: Math.max(0, Math.min(LEVEL_COUNT - 1, Math.floor(next.levelIndex))),
      totalStrokes: Math.max(0, Math.floor(next.totalStrokes)),
    })
  }, [])

  const clearProgress = useCallback(() => setProgress(EMPTY), [])

  return { progress, hydrated, saveProgress, clearProgress }
}
