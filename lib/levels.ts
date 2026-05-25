/**
 * Public level API. Returns a deterministic level for any in-range
 * index, caching results so repeated lookups are free. The generator
 * is seeded by `id`, so a given index always yields the same layout.
 */

import { LEVEL_COUNT, generateLevel } from './levelGenerator'
import type { Level } from './types'

const cache = new Map<number, Level>()

export function getLevel(index: number): Level {
  const safe = Math.max(0, Math.min(LEVEL_COUNT - 1, Math.floor(index)))
  const id = safe + 1
  let level = cache.get(id)
  if (!level) {
    level = generateLevel(id)
    cache.set(id, level)
  }
  return level
}

export { LEVEL_COUNT }
