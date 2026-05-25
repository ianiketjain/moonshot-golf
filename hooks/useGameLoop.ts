/**
 * requestAnimationFrame loop. Calls `tick(deltaSeconds)` each frame
 * while `active` is true and cancels cleanly on unmount.
 */

import { useEffect, useRef } from 'react'

export function useGameLoop(tick: (dt: number) => void, active: boolean): void {
  const tickRef = useRef(tick)
  tickRef.current = tick

  useEffect(() => {
    if (!active) return
    let rafId = 0
    let last = performance.now()
    const loop = (now: number): void => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      tickRef.current(dt)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [active])
}
