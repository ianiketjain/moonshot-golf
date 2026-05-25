/**
 * Top-bar HUD showing the current hole, the stroke counter, and a
 * par indicator that color-codes under/over par.
 */

'use client'

import { useEffect, useState } from 'react'
import { STRINGS } from '../lib/strings'
import type { HUDProps } from '../lib/types'

export function HUD({ levelId, par, strokes }: HUDProps) {
  const [flip, setFlip] = useState(false)
  useEffect(() => {
    setFlip(true)
    const id = window.setTimeout(() => setFlip(false), 280)
    return () => window.clearTimeout(id)
  }, [strokes])

  const diff = strokes - par
  const parColor = diff < 0 ? 'text-emerald-500' : diff > 0 ? 'text-rose-500' : 'text-text/70'

  return (
    <header
      className="pointer-events-none fixed left-0 right-0 top-0 z-30 select-none"
      aria-label={STRINGS.hud.label}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4 text-xs uppercase tracking-[0.25em] text-text">
        <span className="font-medium">
          {STRINGS.hud.hole} {levelId.toString().padStart(2, '0')}
        </span>
        <span className="flex items-baseline gap-2" style={{ perspective: '400px' }}>
          <span className="text-text/50">{STRINGS.hud.strokes}</span>
          <span
            className={`inline-block min-w-[1.5ch] text-center text-sm font-semibold transition-transform duration-300 ${
              flip ? 'rotate-x-180' : ''
            }`}
            style={{
              transform: flip ? 'rotateX(180deg)' : 'rotateX(0deg)',
              transition: 'transform 280ms ease',
            }}
          >
            {strokes}
          </span>
        </span>
        <span className={`font-medium ${parColor}`}>
          {STRINGS.hud.par} {par}
        </span>
      </div>
      <div className="mx-auto h-px max-w-5xl bg-border" />
    </header>
  )
}
