/**
 * Steps the ball forward by `dt` seconds. Returns a mutated `Ball` plus
 * a flag indicating the ball sank in the hole. Wall and obstacle
 * collisions are resolved with reflective bounces; friction is applied
 * each frame and the ball is parked when its speed drops below
 * STOP_SPEED.
 */

import { FRICTION, HOLE_SINK_FACTOR, STOP_SPEED } from '../lib/constants'
import {
  applyFriction,
  circleCollision,
  distance,
  length,
  pushOutOfCircle,
  pushOutOfRect,
  rectCollision,
  reflectVelocity,
  wallBounce,
} from '../lib/physics'
import type { Ball, Hole, Obstacle, StepResult } from '../lib/types'

export function stepBall(
  ball: Ball,
  obstacles: Obstacle[],
  hole: Hole,
  canvasW: number,
  canvasH: number,
  dt: number
): StepResult {
  if (!ball.isMoving) return { ball, sunk: false, hitObstacle: false }

  const frameScale = dt * 60
  let next: Ball = {
    ...ball,
    pos: {
      x: ball.pos.x + ball.vel.x * frameScale,
      y: ball.pos.y + ball.vel.y * frameScale,
    },
  }

  next = wallBounce(next, canvasW, canvasH)

  let hitObstacle = false
  for (const obs of obstacles) {
    if (obs.type === 'rect') {
      const normal = rectCollision(next, obs, canvasW, canvasH)
      if (normal) {
        hitObstacle = true
        next = {
          ...next,
          pos: pushOutOfRect(next, obs, canvasW, canvasH, normal),
          vel: reflectVelocity(next.vel, normal),
        }
      }
    } else {
      const normal = circleCollision(next, obs, canvasW, canvasH)
      if (normal) {
        hitObstacle = true
        next = {
          ...next,
          pos: pushOutOfCircle(next, obs, canvasW, canvasH, normal),
          vel: reflectVelocity(next.vel, normal),
        }
      }
    }
  }

  const holePx = {
    x: hole.pos.x * canvasW,
    y: hole.pos.y * canvasH,
  }
  const holeR = hole.radius * Math.min(canvasW, canvasH)
  const distToHole = distance(next.pos, holePx)
  const speed = length(next.vel)
  if (distToHole < holeR * HOLE_SINK_FACTOR && speed < 9) {
    return {
      ball: {
        ...next,
        pos: holePx,
        vel: { x: 0, y: 0 },
        isMoving: false,
      },
      sunk: true,
      hitObstacle,
    }
  }

  next = { ...next, vel: applyFriction(next.vel, FRICTION) }
  if (length(next.vel) < STOP_SPEED) {
    next = { ...next, vel: { x: 0, y: 0 }, isMoving: false }
  }
  return { ball: next, sunk: false, hitObstacle }
}
