/**
 * Frosted-glass overlay shown when the ball sinks. Reports strokes vs.
 * par and offers the next hole. Includes a small confetti burst.
 */

'use client'

import { useMemo } from 'react'
import { STRINGS, overParLabel, underParLabel } from '../lib/strings'
import type { Confetto, LevelCompleteProps } from '../lib/types'

const PALETTE = ['#ff6b6b', '#ffd166', '#06d6a0', '#118ab2', '#b06ab3', '#f8ffae']

function buildConfetti(seed: number): Confetto[] {
  const out: Confetto[] = []
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2
    const r = 90 + ((i * 37 + seed) % 60)
    out.push({
      id: i,
      cx: Math.cos(angle) * r,
      cy: Math.sin(angle) * r,
      color: PALETTE[i % PALETTE.length] as string,
      delay: (i * 18) % 220,
    })
  }
  return out
}

export function LevelComplete({
  strokes,
  par,
  hasNext,
  isFinalSummary,
  totalStrokes,
  onNext,
  onReset,
}: LevelCompleteProps) {
  const diff = strokes - par
  const label =
    diff < 0 ? underParLabel(Math.abs(diff)) : diff > 0 ? overParLabel(diff) : STRINGS.complete.par
  const tone = diff < 0 ? 'text-emerald-500' : diff > 0 ? 'text-rose-500' : 'text-text/70'
  const confetti = useMemo(() => buildConfetti(strokes + par), [strokes, par])

  return (
    <div className="text-white fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-md">
      <div
        className="relative w-[88%] max-w-sm rounded-3xl border border-border bg-surface/95 px-8 py-10 text-center shadow-2xl backdrop-blur-2xl"
        style={{ animation: 'scaleIn 0.4s ease-out forwards', opacity: 0 }}
      >
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {confetti.map((c) => (
            <span
              key={c.id}
              className="absolute h-1.5 w-1.5 rounded-full"
              style={
                {
                  background: c.color,
                  animation: `confettiBurst 0.9s ease-out ${c.delay}ms forwards`,
                  ['--cx' as string]: `${c.cx}px`,
                  ['--cy' as string]: `${c.cy}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <p className="text-xs uppercase tracking-[0.4em] text-text/50">
          {isFinalSummary ? STRINGS.complete.roundHeading : STRINGS.complete.holeHeading}
        </p>
        <p className="mt-3 font-serif text-5xl text-[#00ff1e]">{STRINGS.complete.check}</p>
        <p className="mt-4 text-sm uppercase tracking-[0.3em] text-text/70">
          {strokes} {strokes === 1 ? STRINGS.complete.strokeSingle : STRINGS.complete.strokePlural}
        </p>
        <p className={`mt-1 text-xs uppercase tracking-[0.3em] ${tone}`}>{label}</p>
        {isFinalSummary && (
          <p className="mt-6 text-xs uppercase tracking-[0.3em] text-text/60">
            {STRINGS.complete.total} {totalStrokes}
          </p>
        )}
        <div className="mt-8 flex items-center justify-center gap-3">
          {hasNext ? (
            <button
              type="button"
              onClick={onNext}
              className="text-white rounded-full border border-text/20 px-6 py-2 text-xs uppercase tracking-[0.35em] text-text transition hover:bg-text hover:text-bg"
            >
              {STRINGS.complete.nextHole}
            </button>
          ) : (
            <button
              type="button"
              onClick={onReset}
              className="rounded-full border border-text/20 px-6 py-2 text-xs uppercase tracking-[0.35em] text-text transition hover:bg-text hover:text-bg"
            >
              {STRINGS.complete.playAgain}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
