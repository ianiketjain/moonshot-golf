/**
 * Top-level UI wrapper. Owns level progression, stroke counts, and
 * overlay state (intro / level-complete / final summary). Wires the
 * canvas to HUD, toggles, and keyboard shortcuts. On mount, restores
 * any in-flight round from localStorage via `useRoundProgress` so a
 * refresh resumes at the same hole.
 */

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRoundProgress } from '../hooks/useRoundProgress'
import { useStats } from '../hooks/useStats'
import { useTheme } from '../hooks/useTheme'
import { LEVEL_COUNT, getLevel } from '../lib/levels'
import { STRINGS } from '../lib/strings'
import { AudioToggle } from './AudioToggle'
import { GameCanvas } from './GameCanvas'
import { HUD } from './HUD'
import { IntroScreen } from './IntroScreen'
import { LevelComplete } from './LevelComplete'
import { ThemeToggle } from './ThemeToggle'

type Phase = 'intro' | 'play' | 'complete' | 'final'

export function GameShell() {
  const { theme } = useTheme()
  const { stats, hydrated: statsHydrated, recordHole, recordRound, reset: resetStats } = useStats()
  const { progress, hydrated: progressHydrated, saveProgress, clearProgress } = useRoundProgress()
  const [phase, setPhase] = useState<Phase>('intro')
  const [levelIndex, setLevelIndex] = useState(0)
  const [strokes, setStrokes] = useState(0)
  const [totalStrokes, setTotalStrokes] = useState(0)
  const [resetSignal, setResetSignal] = useState(0)
  const restoredRef = useRef(false)

  useEffect(() => {
    if (!progressHydrated || restoredRef.current) return
    restoredRef.current = true
    setLevelIndex(progress.levelIndex)
    setTotalStrokes(progress.totalStrokes)
  }, [progressHydrated, progress])

  const level = useMemo(() => getLevel(levelIndex), [levelIndex])

  const onStart = useCallback(() => setPhase('play'), [])

  const onStroke = useCallback(() => {
    setStrokes((s) => s + 1)
    setTotalStrokes((s) => s + 1)
  }, [])

  const onSink = useCallback(() => {
    const isLast = levelIndex === LEVEL_COUNT - 1
    recordHole()
    if (isLast) {
      recordRound(totalStrokes)
      clearProgress()
    } else {
      saveProgress({
        levelIndex: levelIndex + 1,
        totalStrokes,
      })
    }
    setPhase(isLast ? 'final' : 'complete')
  }, [levelIndex, recordHole, recordRound, totalStrokes, saveProgress, clearProgress])

  const onNext = useCallback(() => {
    setStrokes(0)
    setLevelIndex((i) => Math.min(LEVEL_COUNT - 1, i + 1))
    setResetSignal((n) => n + 1)
    setPhase('play')
  }, [])

  const onReset = useCallback(() => {
    setStrokes(0)
    setTotalStrokes(0)
    setLevelIndex(0)
    setResetSignal((n) => n + 1)
    clearProgress()
    setPhase('play')
  }, [clearProgress])

  const onStartFresh = useCallback(() => {
    setStrokes(0)
    setTotalStrokes(0)
    setLevelIndex(0)
    setResetSignal((n) => n + 1)
    clearProgress()
    resetStats()
  }, [clearProgress, resetStats])

  const onReplayStroke = useCallback(() => {
    setStrokes(0)
    setResetSignal((n) => n + 1)
  }, [])

  useEffect(() => {
    if (phase !== 'play') return
    const onKey = (e: KeyboardEvent): void => {
      if (e.code === 'Space') {
        e.preventDefault()
        onReplayStroke()
      } else if (e.code === 'Escape') {
        setPhase('intro')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, onReplayStroke])

  return (
    <div className="relative min-h-screen w-full bg-bg text-text">
      {phase === 'play' && <HUD levelId={level.id} par={level.par} strokes={strokes} />}

      <main className="relative mx-auto flex h-screen max-w-5xl flex-col px-4 pb-6 pt-20">
        <div className="relative flex-1">
          <GameCanvas
            level={level}
            theme={theme}
            paused={phase !== 'play'}
            isComplete={phase === 'complete' || phase === 'final'}
            onStroke={onStroke}
            onSink={onSink}
            resetSignal={resetSignal}
          />
        </div>
        <footer className="mt-4 flex items-center justify-between text-[10px] uppercase tracking-[0.4em] text-text/50">
          <span>{STRINGS.controls.hint}</span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <AudioToggle />
          </div>
        </footer>
      </main>

      {phase === 'intro' && (
        <IntroScreen
          onStart={onStart}
          onStartFresh={onStartFresh}
          resumingFromHole={
            progressHydrated && progress.levelIndex > 0 ? progress.levelIndex + 1 : null
          }
          stats={stats}
          statsHydrated={statsHydrated}
        />
      )}
      {(phase === 'complete' || phase === 'final') && (
        <LevelComplete
          strokes={strokes}
          par={level.par}
          hasNext={phase === 'complete'}
          isFinalSummary={phase === 'final'}
          totalStrokes={totalStrokes}
          onNext={onNext}
          onReset={onReset}
        />
      )}
    </div>
  )
}
