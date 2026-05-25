/**
 * Centralized UI copy. Every user-facing string in the app should
 * route through this module so wording stays consistent and any
 * future localization is a single-file change.
 */

export const STRINGS = {
  meta: {
    title: 'Moonshot Golf · A minimalist round of golf',
    description: 'A short game. A long feeling.',
  },
  intro: {
    screenLabel: 'Title screen',
    tagline: 'A Minimalist Round',
    title: 'Moonshot Golf',
    subtitle: 'A short game. A long feeling.',
    cta: 'Tap to play',
    ctaAriaLabel: 'Start game',
    startFresh: 'Start fresh',
    startFreshAriaLabel: 'Discard round progress and start over',
  },
  stats: {
    holeSingle: 'hole',
    holePlural: 'holes',
    played: 'played',
    roundSingle: 'round',
    roundPlural: 'rounds',
    best: 'best',
    strokes: 'strokes',
  },
  hud: {
    label: 'Game heads-up display',
    hole: 'Hole',
    strokes: 'Strokes',
    par: 'Par',
  },
  complete: {
    holeHeading: 'Hole Complete',
    roundHeading: 'Round Complete',
    check: '✓',
    strokeSingle: 'Stroke',
    strokePlural: 'Strokes',
    underPar: 'UNDER PAR',
    overPar: 'OVER PAR',
    par: 'PAR',
    total: 'Total',
    nextHole: 'Next hole →',
    playAgain: 'Play again',
  },
  controls: {
    hint: 'Drag the ball to aim · release to shoot',
    toggleMusic: 'Toggle music',
    toggleTheme: 'Toggle theme',
  },
  canvas: {
    label: 'Golf game',
  },
} as const

export function holesPlayedLabel(count: number): string {
  const unit = count === 1 ? STRINGS.stats.holeSingle : STRINGS.stats.holePlural
  return `${count} ${unit} ${STRINGS.stats.played}`
}

export function roundsLabel(count: number): string {
  const unit = count === 1 ? STRINGS.stats.roundSingle : STRINGS.stats.roundPlural
  return `${count} ${unit}`
}

export function bestRoundLabel(strokes: number): string {
  return `${STRINGS.stats.best} ${strokes} ${STRINGS.stats.strokes}`
}

export function underParLabel(amount: number): string {
  return `${amount} ${STRINGS.complete.underPar}`
}

export function overParLabel(amount: number): string {
  return `+${amount} ${STRINGS.complete.overPar}`
}
