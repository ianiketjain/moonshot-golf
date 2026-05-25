/**
 * Shared type definitions for the entire application. Every interface
 * lives here so consumers have a single import surface. Sections:
 *   - Core game primitives (Vec2, Ball, Level, …)
 *   - Physics intermediates (StepResult, ResolvedRect, Bounds)
 *   - Persisted session shapes (Stats, RoundProgress)
 *   - Drag input (DragState, DragHandlers, UseDragArgs)
 *   - Component prop + visual data shapes
 */

import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'

// === Core game primitives ===

export interface Vec2 {
  x: number
  y: number
}

export interface Ball {
  pos: Vec2
  vel: Vec2
  radius: number
  isMoving: boolean
}

export type ObstacleShape = 'rect' | 'circle'

export interface Obstacle {
  type: ObstacleShape
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  color: string
}

export interface Hole {
  pos: Vec2
  radius: number
}

export interface Level {
  id: number
  par: number
  ballStart: Vec2
  hole: Hole
  obstacles: Obstacle[]
  wallColor: string
  accentColor: string
}

export interface GameState {
  level: Level
  ball: Ball
  strokes: number
  totalStrokes: number
  isDragging: boolean
  dragStart: Vec2 | null
  dragCurrent: Vec2 | null
  isComplete: boolean
}

export type Theme = 'light' | 'dark'

// === Physics intermediates ===

export interface StepResult {
  ball: Ball
  sunk: boolean
  hitObstacle: boolean
}

export interface ResolvedRect {
  left: number
  top: number
  right: number
  bottom: number
}

export interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

// === Persisted session shapes ===

export interface Stats {
  holesPlayed: number
  roundsPlayed: number
  bestRoundStrokes: number | null
  lastPlayedAt: string | null
}

export interface RoundProgress {
  levelIndex: number
  totalStrokes: number
}

// === Drag input ===

export interface DragState {
  isDragging: boolean
  current: Vec2 | null
}

export interface DragHandlers {
  onPointerDown: (e: ReactPointerEvent<HTMLCanvasElement>) => void
  onPointerMove: (e: ReactPointerEvent<HTMLCanvasElement>) => void
  onPointerUp: (e: ReactPointerEvent<HTMLCanvasElement>) => void
  onPointerCancel: () => void
}

export interface UseDragArgs {
  getBallPos: () => Vec2
  canRelease: boolean
  onShoot: (dir: Vec2, power: number) => void
}

// === Component prop + visual data shapes ===

export interface IntroScreenProps {
  onStart: () => void
  onStartFresh: () => void
  resumingFromHole: number | null
  stats: Stats
  statsHydrated: boolean
}

export interface IntroBlob {
  color: string
  size: string
  blur: string
  opacity: number
  position: CSSProperties
  animation: string
}

export interface HUDProps {
  levelId: number
  par: number
  strokes: number
}

export interface GameCanvasProps {
  level: Level
  theme: Theme
  paused: boolean
  isComplete: boolean
  onStroke: () => void
  onSink: () => void
  resetSignal: number
}

export interface CanvasSize {
  width: number
  height: number
}

export interface CanvasBlob {
  x: number
  y: number
  rx: number
  ry: number
  rot: number
}

export interface LevelCompleteProps {
  strokes: number
  par: number
  hasNext: boolean
  isFinalSummary: boolean
  totalStrokes: number
  onNext: () => void
  onReset: () => void
}

export interface Confetto {
  id: number
  cx: number
  cy: number
  color: string
  delay: number
}
