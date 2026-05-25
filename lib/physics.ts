/**
 * Pure physics helpers. No React, no DOM, no side-effects: every function
 * accepts plain values and returns plain values so they're easy to test
 * and reuse from `usePhysics`. All obstacle coordinates are normalized
 * (0..1) and resolved to pixels via the provided canvas dimensions.
 */

import type { Ball, Obstacle, ResolvedRect, Vec2 } from './types'

export function applyFriction(vel: Vec2, friction: number): Vec2 {
  return { x: vel.x * friction, y: vel.y * friction }
}

export function length(v: Vec2): number {
  return Math.hypot(v.x, v.y)
}

export function normalize(v: Vec2): Vec2 {
  const l = length(v)
  if (l === 0) return { x: 0, y: 0 }
  return { x: v.x / l, y: v.y / l }
}

export function reflectVelocity(vel: Vec2, normal: Vec2): Vec2 {
  const dot = vel.x * normal.x + vel.y * normal.y
  return {
    x: vel.x - 2 * dot * normal.x,
    y: vel.y - 2 * dot * normal.y,
  }
}

export function isInsideCircle(point: Vec2, center: Vec2, radius: number): boolean {
  const dx = point.x - center.x
  const dy = point.y - center.y
  return dx * dx + dy * dy <= radius * radius
}

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function resolveRect(rect: Obstacle, cw: number, ch: number): ResolvedRect {
  const w = (rect.width ?? 0) * cw
  const h = (rect.height ?? 0) * ch
  const left = rect.x * cw - w / 2
  const top = rect.y * ch - h / 2
  return { left, top, right: left + w, bottom: top + h }
}

export function rectCollision(
  ball: Ball,
  rect: Obstacle,
  canvasW: number,
  canvasH: number
): Vec2 | null {
  const r = resolveRect(rect, canvasW, canvasH)
  const closestX = Math.max(r.left, Math.min(ball.pos.x, r.right))
  const closestY = Math.max(r.top, Math.min(ball.pos.y, r.bottom))
  const dx = ball.pos.x - closestX
  const dy = ball.pos.y - closestY
  const distSq = dx * dx + dy * dy
  if (distSq > ball.radius * ball.radius) return null
  if (distSq === 0) {
    const overlapX = Math.min(Math.abs(ball.pos.x - r.left), Math.abs(ball.pos.x - r.right))
    const overlapY = Math.min(Math.abs(ball.pos.y - r.top), Math.abs(ball.pos.y - r.bottom))
    return overlapX < overlapY
      ? { x: ball.pos.x < (r.left + r.right) / 2 ? -1 : 1, y: 0 }
      : { x: 0, y: ball.pos.y < (r.top + r.bottom) / 2 ? -1 : 1 }
  }
  const d = Math.sqrt(distSq)
  return { x: dx / d, y: dy / d }
}

export function circleCollision(
  ball: Ball,
  obs: Obstacle,
  canvasW: number,
  canvasH: number
): Vec2 | null {
  const cx = obs.x * canvasW
  const cy = obs.y * canvasH
  const r = (obs.radius ?? 0) * Math.min(canvasW, canvasH)
  const dx = ball.pos.x - cx
  const dy = ball.pos.y - cy
  const distSq = dx * dx + dy * dy
  const combined = ball.radius + r
  if (distSq > combined * combined) return null
  const d = Math.sqrt(distSq) || 1
  return { x: dx / d, y: dy / d }
}

export function pushOutOfRect(
  ball: Ball,
  rect: Obstacle,
  canvasW: number,
  canvasH: number,
  normal: Vec2
): Vec2 {
  const r = resolveRect(rect, canvasW, canvasH)
  const closestX = Math.max(r.left, Math.min(ball.pos.x, r.right))
  const closestY = Math.max(r.top, Math.min(ball.pos.y, r.bottom))
  const dx = ball.pos.x - closestX
  const dy = ball.pos.y - closestY
  const d = Math.hypot(dx, dy)
  const overlap = ball.radius - d
  if (overlap <= 0) return ball.pos
  return {
    x: ball.pos.x + normal.x * (overlap + 0.5),
    y: ball.pos.y + normal.y * (overlap + 0.5),
  }
}

export function pushOutOfCircle(
  ball: Ball,
  obs: Obstacle,
  canvasW: number,
  canvasH: number,
  normal: Vec2
): Vec2 {
  const r = (obs.radius ?? 0) * Math.min(canvasW, canvasH)
  const cx = obs.x * canvasW
  const cy = obs.y * canvasH
  const d = Math.hypot(ball.pos.x - cx, ball.pos.y - cy)
  const overlap = ball.radius + r - d
  if (overlap <= 0) return ball.pos
  return {
    x: ball.pos.x + normal.x * (overlap + 0.5),
    y: ball.pos.y + normal.y * (overlap + 0.5),
  }
}

export function wallBounce(ball: Ball, canvasW: number, canvasH: number): Ball {
  let { x, y } = ball.pos
  let { x: vx, y: vy } = ball.vel
  const r = ball.radius
  if (x - r < 0) {
    x = r
    vx = -vx
  } else if (x + r > canvasW) {
    x = canvasW - r
    vx = -vx
  }
  if (y - r < 0) {
    y = r
    vy = -vy
  } else if (y + r > canvasH) {
    y = canvasH - r
    vy = -vy
  }
  return {
    ...ball,
    pos: { x, y },
    vel: { x: vx, y: vy },
  }
}
