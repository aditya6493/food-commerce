import { HERO_CUSTOMER_PORTRAIT_COUNT } from "@/lib/hero-customer-portraits"

/** One vertical loop (duplicated in the UI for seamless scroll). */
export const HERO_CUSTOMER_TILE_ROWS = 16

function forbiddenNeighbors(
  grid: number[][],
  row: number,
  col: number,
  rows: number,
  cols: number,
): Set<number> {
  const used = new Set<number>()
  const add = (r: number, c: number) => {
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      const v = grid[r]![c]
      if (v !== undefined) used.add(v)
    }
  }
  add(row - 1, col)
  add(row + 1, col)
  add(row, col - 1)
  add(row, col + 1)
  add(row - 1, col - 1)
  add(row - 1, col + 1)
  add(row + 1, col - 1)
  add(row + 1, col + 1)
  return used
}

function pickPortrait(forbidden: Set<number>, poolSize: number, salt: number): number {
  for (let k = 0; k < poolSize; k++) {
    const candidate = (salt + k) % poolSize
    if (!forbidden.has(candidate)) return candidate
  }
  for (let k = 0; k < poolSize; k++) {
    if (!forbidden.has(k)) return k
  }
  return salt % poolSize
}

/**
 * Fills a column-major backdrop grid so no identical portrait touches another
 * orthogonally (or on a corner). Last row ≠ first row per column for scroll seams.
 */
export function buildHeroCustomerTileGrid(
  cols: number,
  rows: number,
  poolSize = HERO_CUSTOMER_PORTRAIT_COUNT,
): number[][] {
  const grid: number[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => -1))

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const forbidden = forbiddenNeighbors(grid, r, c, rows, cols)
      grid[r]![c] = pickPortrait(forbidden, poolSize, r * 13 + c * 17)
    }
  }

  for (let c = 0; c < cols; c++) {
    if (grid[rows - 1]![c] === grid[0]![c]) {
      const forbidden = forbiddenNeighbors(grid, rows - 1, c, rows, cols)
      forbidden.add(grid[0]![c]!)
      grid[rows - 1]![c] = pickPortrait(forbidden, poolSize, rows * 19 + c * 23)
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const forbidden = forbiddenNeighbors(grid, r, c, rows, cols)
      if (forbidden.has(grid[r]![c]!)) {
        grid[r]![c] = pickPortrait(forbidden, poolSize, r * 29 + c * 31)
      }
    }
  }

  return grid
}

export function columnIndicesFromGrid(grid: number[][], col: number): number[] {
  const loop = grid.map((row) => row[col]!)
  return [...loop, ...loop]
}