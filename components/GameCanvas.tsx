/**
 * Canvas renderer + interactive surface. Owns the per-frame loop:
 * resolves drag input, advances physics via `stepBall`, paints the
 * course/obstacles/hole/ball, and renders the aim line directly on
 * the canvas so it tracks the ball even while it's still rolling.
 */

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { playBounce } from '../lib/audio'
import { BALL_RADIUS, MAX_DRAG, MAX_POWER } from '../lib/constants'
import { stepBall } from '../hooks/usePhysics'
import { useDrag } from '../hooks/useDrag'
import { useGameLoop } from '../hooks/useGameLoop'
import type {
  Ball,
  CanvasBlob,
  CanvasSize,
  GameCanvasProps,
  Level,
  Theme,
  Vec2,
} from '../lib/types'
import { STRINGS } from '../lib/strings'

function makeBall(level: Level, size: CanvasSize): Ball {
  return {
    pos: {
      x: level.ballStart.x * size.width,
      y: level.ballStart.y * size.height,
    },
    vel: { x: 0, y: 0 },
    radius: BALL_RADIUS,
    isMoving: false,
  }
}

function parseGradient(css: string): {
  angle: number
  stops: Array<{ offset: number; color: string }>
} {
  const inner = css.replace(/^linear-gradient\(/, '').replace(/\)$/, '')
  const parts = splitTopLevel(inner)
  const angleStr = parts[0]?.trim() ?? '135deg'
  const angleMatch = angleStr.match(/(-?\d+(?:\.\d+)?)deg/)
  const angle = angleMatch ? parseFloat(angleMatch[1] as string) : 135
  const stops = parts.slice(1).map((part, idx, arr) => {
    const m = part.trim().match(/^(.+?)\s+(\d+(?:\.\d+)?)%$/)
    if (m) {
      return {
        color: (m[1] as string).trim(),
        offset: parseFloat(m[2] as string) / 100,
      }
    }
    return { color: part.trim(), offset: idx / Math.max(1, arr.length - 1) }
  })
  return { angle, stops }
}

function splitTopLevel(input: string): string[] {
  const out: string[] = []
  let depth = 0
  let buf = ''
  for (const ch of input) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      out.push(buf)
      buf = ''
    } else {
      buf += ch
    }
  }
  if (buf) out.push(buf)
  return out
}

function fillBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  gradient: string
): void {
  const { angle, stops } = parseGradient(gradient)
  const rad = (angle * Math.PI) / 180
  const cx = w / 2
  const cy = h / 2
  const len = Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad))
  const dx = Math.sin(rad) * len * 0.5
  const dy = -Math.cos(rad) * len * 0.5
  const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy)
  stops.forEach((s) => grad.addColorStop(Math.min(1, Math.max(0, s.offset)), s.color))
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
}

function buildBlobs(w: number, h: number, levelId: number): CanvasBlob[] {
  const seed = levelId * 17 + 3
  const out: CanvasBlob[] = []
  for (let i = 0; i < 4; i++) {
    const t = (i + seed) * 0.31
    out.push({
      x: ((Math.sin(t) + 1) / 2) * w,
      y: ((Math.cos(t * 1.3) + 1) / 2) * h,
      rx: 60 + ((i * 47 + seed) % 80),
      ry: 40 + ((i * 31 + seed) % 60),
      rot: (i * 0.6 + seed) % Math.PI,
    })
  }
  return out
}

function drawBlobs(ctx: CanvasRenderingContext2D, blobs: CanvasBlob[], theme: Theme): void {
  ctx.save()
  ctx.fillStyle = theme === 'dark' ? 'rgba(255,250,240,0.06)' : 'rgba(255,250,240,0.35)'
  blobs.forEach((b) => {
    ctx.beginPath()
    ctx.ellipse(b.x, b.y, b.rx, b.ry, b.rot, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.restore()
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function drawObstacles(
  ctx: CanvasRenderingContext2D,
  level: Level,
  w: number,
  h: number,
  theme: Theme
): void {
  level.obstacles.forEach((o) => {
    ctx.save()
    ctx.fillStyle = theme === 'dark' ? '#f0ece4' : o.color
    if (o.type === 'rect') {
      const ow = (o.width ?? 0) * w
      const oh = (o.height ?? 0) * h
      roundRect(ctx, o.x * w - ow / 2, o.y * h - oh / 2, ow, oh, 8)
      ctx.fill()
    } else {
      const r = (o.radius ?? 0) * Math.min(w, h)
      ctx.beginPath()
      ctx.arc(o.x * w, o.y * h, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  })
}

function drawHole(
  ctx: CanvasRenderingContext2D,
  level: Level,
  w: number,
  h: number,
  theme: Theme
): void {
  const hx = level.hole.pos.x * w
  const hy = level.hole.pos.y * h
  const hr = level.hole.radius * Math.min(w, h)
  ctx.save()
  ctx.fillStyle = theme === 'dark' ? '#050505' : '#0d0d0d'
  ctx.beginPath()
  ctx.arc(hx, hy, hr, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = theme === 'dark' ? '#f0ece4' : '#1a1a1a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(hx, hy)
  ctx.lineTo(hx, hy - 38)
  ctx.stroke()
  ctx.fillStyle = level.accentColor
  ctx.beginPath()
  ctx.moveTo(hx, hy - 38)
  ctx.lineTo(hx + 16, hy - 32)
  ctx.lineTo(hx, hy - 26)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawBall(ctx: CanvasRenderingContext2D, ball: Ball, theme: Theme): void {
  ctx.save()
  ctx.shadowColor = theme === 'dark' ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.3)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetY = 2
  ctx.fillStyle = theme === 'dark' ? '#f0f0f0' : '#ffffff'
  ctx.beginPath()
  ctx.arc(ball.pos.x, ball.pos.y, ball.radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawDragLine(
  ctx: CanvasRenderingContext2D,
  ballPos: Vec2,
  dragCurrent: Vec2,
  theme: Theme,
  time: number
): void {
  const dx = ballPos.x - dragCurrent.x
  const dy = ballPos.y - dragCurrent.y
  const mag = Math.hypot(dx, dy)
  if (mag < 2) return
  const clamped = Math.min(mag, MAX_DRAG)
  const power = Math.round((clamped / MAX_DRAG) * 100)
  const tipX = ballPos.x + (dx / mag) * clamped
  const tipY = ballPos.y + (dy / mag) * clamped
  const stroke = theme === 'dark' ? '#ffffff' : '#0d0d0d'

  ctx.save()
  ctx.strokeStyle = stroke
  ctx.globalAlpha = 0.65
  ctx.lineWidth = 2
  ctx.setLineDash([6, 6])
  ctx.lineDashOffset = -(time / 30) % 12
  ctx.beginPath()
  ctx.moveTo(ballPos.x, ballPos.y)
  ctx.lineTo(tipX, tipY)
  ctx.stroke()
  ctx.setLineDash([])

  const angle = Math.atan2(tipY - ballPos.y, tipX - ballPos.x)
  const headLen = 12
  ctx.globalAlpha = 0.75
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(
    tipX - headLen * Math.cos(angle - Math.PI / 6),
    tipY - headLen * Math.sin(angle - Math.PI / 6)
  )
  ctx.lineTo(tipX, tipY)
  ctx.lineTo(
    tipX - headLen * Math.cos(angle + Math.PI / 6),
    tipY - headLen * Math.sin(angle + Math.PI / 6)
  )
  ctx.stroke()

  const labelW = 48
  const labelH = 20
  const labelX = tipX + 14
  const labelY = tipY - labelH / 2
  ctx.globalAlpha = 1
  ctx.fillStyle = theme === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.78)'
  roundRect(ctx, labelX, labelY, labelW, labelH, 10)
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.globalAlpha = 0.2
  ctx.stroke()
  ctx.globalAlpha = 1
  ctx.fillStyle = stroke
  ctx.font = '600 11px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${power}%`, labelX + labelW / 2, labelY + labelH / 2)
  ctx.restore()
}

export function GameCanvas({
  level,
  theme,
  paused,
  isComplete,
  onStroke,
  onSink,
  resetSignal,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState<CanvasSize>({ width: 0, height: 0 })
  const ballRef = useRef<Ball>({
    pos: { x: 0, y: 0 },
    vel: { x: 0, y: 0 },
    radius: BALL_RADIUS,
    isMoving: false,
  })
  const sunkRef = useRef(false)
  const [, force] = useState(0)
  const repaint = useCallback(() => force((n) => n + 1), [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (size.width === 0 || size.height === 0) return
    ballRef.current = makeBall(level, size)
    sunkRef.current = false
    repaint()
  }, [level, size, resetSignal, repaint])

  const blobs = useMemo(() => buildBlobs(size.width, size.height, level.id), [size, level.id])

  const onShoot = useCallback(
    (dir: Vec2, power: number) => {
      const speed = power * MAX_POWER
      ballRef.current = {
        ...ballRef.current,
        vel: { x: dir.x * speed, y: dir.y * speed },
        isMoving: true,
      }
      onStroke()
      repaint()
    },
    [onStroke, repaint]
  )

  const getBallPos = useCallback((): Vec2 => ballRef.current.pos, [])

  const canRelease = !paused && !isComplete
  const { drag, handlers } = useDrag({
    getBallPos,
    canRelease,
    onShoot,
  })

  useGameLoop((dt) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width: w, height: h } = size
    if (w === 0 || h === 0) return

    if (!paused && !isComplete && ballRef.current.isMoving) {
      const result = stepBall(ballRef.current, level.obstacles, level.hole, w, h, dt)
      ballRef.current = result.ball
      if (result.hitObstacle) {
        playBounce()
      }
      if (result.sunk && !sunkRef.current) {
        sunkRef.current = true
        onSink()
      }
    }

    const dpr = window.devicePixelRatio || 1
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr
      canvas.height = h * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    fillBackground(ctx, w, h, level.wallColor)
    drawBlobs(ctx, blobs, theme)
    drawObstacles(ctx, level, w, h, theme)
    drawHole(ctx, level, w, h, theme)
    drawBall(ctx, ballRef.current, theme)
    if (drag.isDragging && drag.current) {
      drawDragLine(ctx, ballRef.current.pos, drag.current, theme, performance.now())
    }
  }, true)

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full overflow-hidden rounded-3xl border border-border"
      role="application"
      aria-label={STRINGS.canvas.label}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none"
        onPointerDown={handlers.onPointerDown}
        onPointerMove={handlers.onPointerMove}
        onPointerUp={handlers.onPointerUp}
        onPointerCancel={handlers.onPointerCancel}
      />
    </div>
  )
}
