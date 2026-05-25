/**
 * Initializes a Lenis instance for buttery scrolling and exposes a
 * shared easing helper. Mounted once at the layout level.
 */

'use client'

import Lenis from '@studio-freight/lenis'
import { useEffect } from 'react'

export function useLenis(): void {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    })
    let rafId = 0
    const raf = (time: number): void => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])
}

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3)
