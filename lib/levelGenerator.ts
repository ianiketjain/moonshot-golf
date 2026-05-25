/**
 * Procedural level generator. Same `id` always yields the same level
 * (seeded with mulberry32) so layouts stay consistent across refreshes
 * while still feeling fresh and varied. Obstacle placement uses a
 * candidate-and-validate loop with a hard retry cap — under heavy
 * constraints we accept fewer obstacles rather than spin forever.
 *
 * Inputs/outputs are pure: no DOM, no React. All positions are
 * normalized 0..1 so the same level renders correctly at any size.
 */

import type { Bounds, Level, Obstacle, Vec2 } from './types'

export const LEVEL_COUNT = 500

const WALL_PALETTE: ReadonlyArray<{ gradient: string; accent: string }> = [
  { gradient: 'linear-gradient(135deg, #f6d365 0%, #fda085 45%, #32be8f 100%)', accent: '#ff3b6b' },
  { gradient: 'linear-gradient(135deg, #ee9ca7 0%, #ffdde1 50%, #b06ab3 100%)', accent: '#1e3a8a' },
  { gradient: 'linear-gradient(135deg, #2193b0 0%, #6dd5ed 60%, #f8ffae 100%)', accent: '#ff7a00' },
  { gradient: 'linear-gradient(135deg, #ff9966 0%, #ff5e62 50%, #b06ab3 100%)', accent: '#16e0bd' },
  { gradient: 'linear-gradient(135deg, #41295a 0%, #2f0743 50%, #ff6a88 100%)', accent: '#ffd166' },
  { gradient: 'linear-gradient(135deg, #4568dc 0%, #b06ab3 100%)', accent: '#ffe066' },
  { gradient: 'linear-gradient(135deg, #56ab2f 0%, #a8e063 100%)', accent: '#ff5a5f' },
  { gradient: 'linear-gradient(135deg, #c471f5 0%, #fa71cd 100%)', accent: '#ffeb3b' },
  { gradient: 'linear-gradient(135deg, #2980b9 0%, #6dd5fa 60%, #ffffff 100%)', accent: '#ff6f61' },
  { gradient: 'linear-gradient(135deg, #f857a6 0%, #ff5858 100%)', accent: '#1abc9c' },
  { gradient: 'linear-gradient(135deg, #ffafbd 0%, #ffc3a0 100%)', accent: '#3d3d6b' },
  { gradient: 'linear-gradient(135deg, #1fa2ff 0%, #12d8fa 50%, #a6ffcb 100%)', accent: '#ff4081' },
  { gradient: 'linear-gradient(135deg, #141e30 0%, #243b55 100%)', accent: '#f6e58d' },
  { gradient: 'linear-gradient(135deg, #b993d6 0%, #8ca6db 100%)', accent: '#ff8a3d' },
  { gradient: 'linear-gradient(135deg, #8e2de2 0%, #4a00e0 100%)', accent: '#fffd80' },
  { gradient: 'linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%)', accent: '#ffbe0b' },
  { gradient: 'linear-gradient(135deg, #fd1d1d 0%, #f56040 100%)', accent: '#2ec4b6' },
  { gradient: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)', accent: '#6f00ff' },
  { gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', accent: '#1d3557' },
  { gradient: 'linear-gradient(135deg, #cfd9df 0%, #e2ebf0 100%)', accent: '#ff3366' },
  { gradient: 'linear-gradient(135deg, #f2994a 0%, #f2c94c 100%)', accent: '#26418f' },
  { gradient: 'linear-gradient(135deg, #2af598 0%, #009efd 100%)', accent: '#ff476f' },
  { gradient: 'linear-gradient(135deg, #ff8a00 0%, #e52e71 100%)', accent: '#00f5d4' },
  { gradient: 'linear-gradient(135deg, #fff1eb 0%, #ace0f9 100%)', accent: '#ef476f' },
  { gradient: 'linear-gradient(135deg, #12c2e9 0%, #c471ed 50%, #f64f59 100%)', accent: '#fffd80' },
  { gradient: 'linear-gradient(135deg, #ff00cc 0%, #333399 100%)', accent: '#ffd60a' },
  { gradient: 'linear-gradient(135deg, #fceabb 0%, #f8b500 100%)', accent: '#3a1c71' },
  { gradient: 'linear-gradient(135deg, #d9a7c7 0%, #fffcdc 100%)', accent: '#222831' },
  { gradient: 'linear-gradient(135deg, #654ea3 0%, #eaafc8 100%)', accent: '#fde74c' },
  { gradient: 'linear-gradient(135deg, #ff512f 0%, #dd2476 100%)', accent: '#a8e6cf' },
  { gradient: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)', accent: '#ff6b35' },
  { gradient: 'linear-gradient(135deg, #ffafbd 0%, #ffc3a0 100%)', accent: '#264653' },
]

const BALL_SAFE_RADIUS = 0.12
const HOLE_SAFE_RADIUS = 0.1
const OBSTACLE_GAP = 0.02
const MIN_BALL_HOLE_DISTANCE = 0.45
const MAX_PLACEMENT_ATTEMPTS = 60

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function next(): number {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v))
}

function jitter(p: Vec2, amount: number, rng: () => number): Vec2 {
  return {
    x: clamp(p.x + (rng() - 0.5) * amount, 0.1, 0.9),
    y: clamp(p.y + (rng() - 0.5) * amount, 0.15, 0.85),
  }
}

const CORNERS: ReadonlyArray<Vec2> = [
  { x: 0.14, y: 0.78 },
  { x: 0.86, y: 0.78 },
  { x: 0.86, y: 0.22 },
  { x: 0.14, y: 0.22 },
]

function ballAndHole(rng: () => number): { ball: Vec2; hole: Vec2 } {
  for (let i = 0; i < 8; i++) {
    const ballIdx = Math.floor(rng() * 4)
    const ball = jitter(CORNERS[ballIdx] as Vec2, 0.06, rng)
    const oppositeIdx = (ballIdx + 2) % 4
    const hole = jitter(CORNERS[oppositeIdx] as Vec2, 0.06, rng)
    if (Math.hypot(hole.x - ball.x, hole.y - ball.y) >= MIN_BALL_HOLE_DISTANCE) {
      return { ball, hole }
    }
  }
  // Fallback to a known-good pair if every random sample fell short.
  return {
    ball: CORNERS[0] as Vec2,
    hole: CORNERS[2] as Vec2,
  }
}

function obstacleBounds(o: Obstacle): Bounds {
  if (o.type === 'rect') {
    const w = o.width ?? 0
    const h = o.height ?? 0
    return {
      minX: o.x - w / 2,
      maxX: o.x + w / 2,
      minY: o.y - h / 2,
      maxY: o.y + h / 2,
    }
  }
  const r = o.radius ?? 0
  return { minX: o.x - r, maxX: o.x + r, minY: o.y - r, maxY: o.y + r }
}

function clearanceFrom(o: Obstacle, p: Vec2): number {
  if (o.type === 'rect') {
    const w = o.width ?? 0
    const h = o.height ?? 0
    const left = o.x - w / 2
    const right = o.x + w / 2
    const top = o.y - h / 2
    const bottom = o.y + h / 2
    const dx = Math.max(left - p.x, 0, p.x - right)
    const dy = Math.max(top - p.y, 0, p.y - bottom)
    return Math.hypot(dx, dy)
  }
  const r = o.radius ?? 0
  return Math.max(0, Math.hypot(o.x - p.x, o.y - p.y) - r)
}

function obstaclesCollide(a: Obstacle, b: Obstacle): boolean {
  const ab = obstacleBounds(a)
  const bb = obstacleBounds(b)
  return (
    ab.minX - OBSTACLE_GAP < bb.maxX &&
    ab.maxX + OBSTACLE_GAP > bb.minX &&
    ab.minY - OBSTACLE_GAP < bb.maxY &&
    ab.maxY + OBSTACLE_GAP > bb.minY
  )
}

function randomObstacle(rng: () => number): Obstacle {
  const isRect = rng() < 0.55
  if (isRect) {
    return {
      type: 'rect',
      x: clamp(0.2 + rng() * 0.6, 0.2, 0.8),
      y: clamp(0.2 + rng() * 0.6, 0.22, 0.78),
      width: 0.05 + rng() * 0.18,
      height: 0.05 + rng() * 0.22,
      color: '#0d0d0d',
    }
  }
  return {
    type: 'circle',
    x: clamp(0.22 + rng() * 0.56, 0.22, 0.78),
    y: clamp(0.22 + rng() * 0.56, 0.24, 0.76),
    radius: 0.04 + rng() * 0.05,
    color: '#0d0d0d',
  }
}

function isObstacleValid(
  candidate: Obstacle,
  ball: Vec2,
  hole: Vec2,
  existing: Obstacle[]
): boolean {
  if (clearanceFrom(candidate, ball) < BALL_SAFE_RADIUS) return false
  if (clearanceFrom(candidate, hole) < HOLE_SAFE_RADIUS) return false
  const b = obstacleBounds(candidate)
  if (b.minX < 0.04 || b.maxX > 0.96 || b.minY < 0.06 || b.maxY > 0.94) {
    return false
  }
  return !existing.some((e) => obstaclesCollide(candidate, e))
}

function pickPalette(rng: () => number): { gradient: string; accent: string } {
  const i = Math.floor(rng() * WALL_PALETTE.length)
  return WALL_PALETTE[i] ?? (WALL_PALETTE[0] as { gradient: string; accent: string })
}

export function generateLevel(id: number): Level {
  if (id < 1 || !Number.isFinite(id)) {
    throw new Error(`generateLevel: invalid id ${id}`)
  }
  const rng = mulberry32(Math.floor(id) * 2654435761 + 0x9e3779b9)

  const { ball, hole } = ballAndHole(rng)

  const targetCount = 2 + Math.floor(rng() * 4)
  const obstacles: Obstacle[] = []
  for (let attempt = 0; attempt < MAX_PLACEMENT_ATTEMPTS; attempt++) {
    if (obstacles.length >= targetCount) break
    const candidate = randomObstacle(rng)
    if (isObstacleValid(candidate, ball, hole, obstacles)) {
      obstacles.push(candidate)
    }
  }

  const palette = pickPalette(rng)
  const ballHoleDistance = Math.hypot(hole.x - ball.x, hole.y - ball.y)
  const par = clamp(Math.round(2 + obstacles.length * 0.35 + ballHoleDistance * 0.6), 2, 5)

  return {
    id,
    par,
    ballStart: ball,
    hole: { pos: hole, radius: 0.022 },
    obstacles,
    wallColor: palette.gradient,
    accentColor: palette.accent,
  }
}
