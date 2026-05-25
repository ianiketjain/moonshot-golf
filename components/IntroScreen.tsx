/**
 * Luxury full-screen intro shown before the first level. The background
 * is a base wash overlaid with four large blurred color blobs that
 * drift across the screen on offset loops — so colors appear to flow.
 * Below the subtitle we surface persisted session stats (holes played
 * and best round) once the localStorage hook has hydrated.
 */

'use client'

import { useEffect, useState } from 'react'
import { playMusic, readMuted } from '../lib/audio'
import { STRINGS, bestRoundLabel, holesPlayedLabel, roundsLabel } from '../lib/strings'
import type { IntroBlob, IntroScreenProps } from '../lib/types'

const BLOBS: IntroBlob[] = [
  {
    color: '#f6d365',
    size: '60vmax',
    blur: '90px',
    opacity: 0.62,
    position: { left: '-15%', top: '-20%' },
    animation: 'flowA 16s ease-in-out infinite',
  },
  {
    color: '#ee9ca7',
    size: '55vmax',
    blur: '95px',
    opacity: 0.55,
    position: { right: '-15%', top: '-10%' },
    animation: 'flowB 20s ease-in-out infinite',
  },
  {
    color: '#2193b0',
    size: '58vmax',
    blur: '100px',
    opacity: 0.5,
    position: { left: '-20%', bottom: '-20%' },
    animation: 'flowC 24s ease-in-out infinite',
  },
  {
    color: '#b06ab3',
    size: '62vmax',
    blur: '105px',
    opacity: 0.5,
    position: { right: '-18%', bottom: '-25%' },
    animation: 'flowD 28s ease-in-out infinite',
  },
]

export function IntroScreen({
  onStart,
  onStartFresh,
  resumingFromHole,
  stats,
  statsHydrated,
}: IntroScreenProps) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (!exiting) return
    const id = window.setTimeout(onStart, 520)
    return () => window.clearTimeout(id)
  }, [exiting, onStart])

  const hasHistory = statsHydrated && stats.holesPlayed > 0

  const startAudioIfAllowed = (): void => {
    if (!readMuted()) playMusic()
  }

  const handleTapToPlay = (): void => {
    startAudioIfAllowed()
    setExiting(true)
  }

  const handleStartFresh = (): void => {
    onStartFresh()
    startAudioIfAllowed()
    setExiting(true)
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden transition-opacity duration-500 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
      aria-label={STRINGS.intro.screenLabel}
    >
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #fdfcfb 0%, #efe6dd 100%)',
          }}
        />
        {BLOBS.map((b, i) => (
          <span
            key={i}
            aria-hidden
            className="absolute rounded-full"
            style={{
              ...b.position,
              width: b.size,
              height: b.size,
              background: b.color,
              filter: `blur(${b.blur})`,
              opacity: b.opacity,
              animation: b.animation,
              willChange: 'transform',
            }}
          />
        ))}
      </div>

      <div aria-hidden className="h-12" />
      <div className="flex flex-col items-center px-6 text-center">
        <span
          className="text-xs uppercase tracking-[0.5em] text-text/60"
          style={{ animation: 'fadeUp 0.8s ease-out 0.2s forwards', opacity: 0 }}
        >
          {STRINGS.intro.tagline}
        </span>
        <h1
          className="mt-6 font-serif text-6xl leading-none text-text sm:text-7xl md:text-8xl"
          style={{ animation: 'fadeUp 0.9s ease-out 0.4s forwards', opacity: 0 }}
        >
          {STRINGS.intro.title}
        </h1>
        <p
          className="mt-5 max-w-xs text-sm tracking-wide text-text/70"
          style={{ animation: 'fadeUp 0.9s ease-out 0.7s forwards', opacity: 0 }}
        >
          {STRINGS.intro.subtitle}
        </p>
        {hasHistory && (
          <p
            className="mt-4 text-[10px] uppercase tracking-[0.4em] text-text/55"
            style={{
              animation: 'fadeUp 0.9s ease-out 0.95s forwards',
              opacity: 0,
            }}
          >
            {holesPlayedLabel(stats.holesPlayed)}
            {stats.roundsPlayed > 0 && ` · ${roundsLabel(stats.roundsPlayed)}`}
            {stats.bestRoundStrokes !== null && ` · ${bestRoundLabel(stats.bestRoundStrokes)}`}
          </p>
        )}
        <button
          type="button"
          onClick={handleTapToPlay}
          className="mt-12 rounded-full border border-text/30 px-8 py-3 text-xs uppercase tracking-[0.5em] text-text transition hover:bg-text hover:text-bg"
          style={{ animation: 'fadeUp 0.9s ease-out 1.2s forwards', opacity: 0 }}
          aria-label={STRINGS.intro.ctaAriaLabel}
        >
          {STRINGS.intro.cta}
        </button>
        {resumingFromHole !== null && (
          <p
            className="mt-4 text-[10px] uppercase tracking-[0.4em] text-text/55"
            style={{
              animation: 'fadeUp 0.9s ease-out 1.35s forwards',
              opacity: 0,
            }}
          >
            Continue from hole {resumingFromHole.toString().padStart(2, '0')}
          </p>
        )}
        {resumingFromHole !== null && (
          <button
            type="button"
            onClick={handleStartFresh}
            className="mt-3 text-[10px] uppercase tracking-[0.4em] text-text/55 underline-offset-4 transition hover:text-text hover:underline"
            style={{
              animation: 'fadeUp 0.9s ease-out 1.5s forwards',
              opacity: 0,
            }}
            aria-label={STRINGS.intro.startFreshAriaLabel}
          >
            {STRINGS.intro.startFresh}
          </button>
        )}
      </div>
      <div aria-hidden className="h-12" />
    </div>
  )
}
