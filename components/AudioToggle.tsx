/**
 * Music on/off button. Backed by the shared `useAudio` hook.
 */

'use client'

import { useAudio } from '../hooks/useAudio'
import { STRINGS } from '../lib/strings'

export function AudioToggle() {
  const { isPlaying, toggle } = useAudio()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={STRINGS.controls.toggleMusic}
      aria-pressed={isPlaying}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/70 backdrop-blur transition hover:scale-105"
    >
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {isPlaying ? (
          <>
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </>
        ) : (
          <>
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
            <line x1="3" y1="3" x2="21" y2="21" />
          </>
        )}
      </svg>
    </button>
  )
}
