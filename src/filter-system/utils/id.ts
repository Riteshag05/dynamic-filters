let counter = 0

/**
 * Generate a process-unique id for filter conditions (React keys / targeted
 * updates). A monotonic counter combined with a short random suffix keeps ids
 * stable and collision-free without pulling in a uuid dependency.
 */
export function createId(prefix = 'flt'): string {
  counter += 1
  return `${prefix}_${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
