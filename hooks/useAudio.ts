/**
 * Thin React wrapper over `lib/audio`. Reads the persisted mute state
 * on mount and exposes a `toggle()` that flips between background-music
 * playing and muted. The `isPlaying` value comes from a shared module
 * store via `useSyncExternalStore`, so every consumer of `useAudio`
 * sees the same value regardless of which component starts the music.
 */

'use client'

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import {
  getMusicPlaying,
  pauseMusic,
  playMusic,
  readMuted,
  subscribeMusicPlaying,
  writeMuted,
} from '../lib/audio'

export function useAudio(): {
  isPlaying: boolean
  isMuted: boolean
  toggle: () => void
} {
  const isPlaying = useSyncExternalStore(subscribeMusicPlaying, getMusicPlaying, () => false)
  const [isMuted, setIsMuted] = useState(false)

  useEffect(() => {
    setIsMuted(readMuted())
  }, [])

  const toggle = useCallback(() => {
    if (isPlaying) {
      pauseMusic()
      setIsMuted(true)
      writeMuted(true)
      return
    }
    setIsMuted(false)
    writeMuted(false)
    playMusic()
  }, [isPlaying])

  return { isPlaying, isMuted, toggle }
}
