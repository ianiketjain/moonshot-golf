/**
 * Pointer-driven aim/drag input. Captures pointerdown when the pointer
 * lands near the live ball position, tracks movement during the drag,
 * and on release computes the shoot vector from the drag-current back
 * to the ball's current position. All state writes go through `setDrag`,
 * which keeps a mirror ref in sync so we never have to read state from
 * inside a setState updater (React 18 StrictMode would otherwise
 * double-invoke any side effect we put there).
 */

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { DRAG_GRAB_RADIUS, MAX_DRAG } from '../lib/constants'
import { distance } from '../lib/physics'
import type { DragHandlers, DragState, UseDragArgs, Vec2 } from '../lib/types'

const IDLE: DragState = { isDragging: false, current: null }

export function useDrag({ getBallPos, canRelease, onShoot }: UseDragArgs): {
  drag: DragState
  handlers: DragHandlers
} {
  const [drag, setDragState] = useState<DragState>(IDLE)
  const dragRef = useRef<DragState>(IDLE)
  const getBallPosRef = useRef(getBallPos)
  getBallPosRef.current = getBallPos
  const canReleaseRef = useRef(canRelease)
  canReleaseRef.current = canRelease

  const setDrag = useCallback((next: DragState): void => {
    dragRef.current = next
    setDragState(next)
  }, [])

  const localPoint = useCallback((e: React.PointerEvent<HTMLCanvasElement>): Vec2 => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }, [])

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!canReleaseRef.current) return
      const p = localPoint(e)
      if (distance(p, getBallPosRef.current()) > DRAG_GRAB_RADIUS) return
      e.currentTarget.setPointerCapture(e.pointerId)
      setDrag({ isDragging: true, current: p })
    },
    [localPoint, setDrag]
  )

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!dragRef.current.isDragging) return
      const point = localPoint(e)
      setDrag({ isDragging: true, current: point })
    },
    [localPoint, setDrag]
  )

  const release = useCallback(() => {
    const d = dragRef.current
    setDrag(IDLE)
    if (!d.isDragging || !d.current) return
    const ball = getBallPosRef.current()
    const dx = ball.x - d.current.x
    const dy = ball.y - d.current.y
    const mag = Math.hypot(dx, dy)
    if (mag <= 4) return
    const clamped = Math.min(mag, MAX_DRAG)
    const power = clamped / MAX_DRAG
    onShoot({ x: dx / mag, y: dy / mag }, power)
  }, [onShoot, setDrag])

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
      release()
    },
    [release]
  )

  const onPointerCancel = useCallback(() => {
    setDrag(IDLE)
  }, [setDrag])

  useEffect(() => {
    return () => setDrag(IDLE)
  }, [setDrag])

  return {
    drag,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}
