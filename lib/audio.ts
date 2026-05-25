/**
 * Audio singletons + pure play/pause helpers. We hold module-level
 * Howl instances so every consumer of the audio API (the music toggle,
 * the canvas's bounce SFX) shares the same underlying sound objects
 * rather than each creating its own. The mute flag is mirrored to
 * localStorage so the preference survives reloads.
 */

import { Howl } from 'howler'

const STORAGE_KEY = 'golf-muted'
const BOUNCE_THROTTLE_MS = 80

let musicHowl: Howl | null = null
let bounceHowl: Howl | null = null
let lastBounceAt = 0
let musicPlaying = false

const playingListeners = new Set<() => void>()

function notifyPlaying(): void {
  playingListeners.forEach((listener) => listener())
}

export function getMusicPlaying(): boolean {
  return musicPlaying
}

export function subscribeMusicPlaying(listener: () => void): () => void {
  playingListeners.add(listener)
  return () => {
    playingListeners.delete(listener)
  }
}

function ensureMusic(): Howl {
  if (!musicHowl) {
    musicHowl = new Howl({
      src: ['/audio/beautiful.mp3'],
      loop: true,
      volume: 0.4,
      html5: true,
    })
  }
  return musicHowl
}

function ensureBounce(): Howl {
  if (!bounceHowl) {
    bounceHowl = new Howl({
      src: ['/audio/faah.mp3'],
      volume: 0.6,
      html5: true,
    })
  }
  return bounceHowl
}

export function readMuted(): boolean {
  if (typeof window === 'undefined') return false
  return window.localStorage.getItem(STORAGE_KEY) === '1'
}

export function writeMuted(muted: boolean): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0')
}

export function playMusic(): void {
  if (typeof window === 'undefined') return
  try {
    ensureMusic().play()
    if (!musicPlaying) {
      musicPlaying = true
      notifyPlaying()
    }
  } catch {
    // Autoplay or load failure; user can retry via the toggle.
  }
}

export function pauseMusic(): void {
  musicHowl?.pause()
  if (musicPlaying) {
    musicPlaying = false
    notifyPlaying()
  }
}

export function playBounce(): void {
  if (typeof window === 'undefined') return
  if (readMuted()) return
  const now = performance.now()
  if (now - lastBounceAt < BOUNCE_THROTTLE_MS) return
  lastBounceAt = now
  try {
    const h = ensureBounce()
    h.stop()
    h.play()
  } catch {
    // Sound effect is non-critical; swallow failures.
  }
}
