import { GRID } from './constants'

export type TetKind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'

/** 每种方块相对其包围盒左上角的格子坐标（已归一化到 min = 0） */
export const TETROMINO_CELLS: Record<TetKind, readonly { x: number; y: number }[]> = {
  I: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 3, y: 0 },
  ],
  O: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ],
  T: [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
  S: [
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ],
  Z: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
  J: [
    { x: 0, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
  L: [
    { x: 2, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
}

export const TETROMINO_COLORS: Record<TetKind, string> = {
  I: '#00ddee',
  O: '#f0c000',
  T: '#a020f0',
  S: '#00c853',
  Z: '#e53935',
  J: '#1e88e5',
  L: '#fb8c00',
}

function drawCells(
  ctx: CanvasRenderingContext2D,
  cells: readonly { x: number; y: number }[],
  originX: number,
  originY: number,
  cellSize: number,
  fill: string,
): void {
  const gap = 1
  ctx.save()
  ctx.fillStyle = fill
  for (const c of cells) {
    const x = originX + c.x * cellSize + gap
    const y = originY + c.y * cellSize + gap
    const s = cellSize - gap * 2
    ctx.fillRect(x, y, s, s)
  }
  ctx.restore()
}

export function drawTetrominoI(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  drawCells(ctx, TETROMINO_CELLS.I, originX, originY, cellSize, TETROMINO_COLORS.I)
}

export function drawTetrominoO(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  drawCells(ctx, TETROMINO_CELLS.O, originX, originY, cellSize, TETROMINO_COLORS.O)
}

export function drawTetrominoT(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  drawCells(ctx, TETROMINO_CELLS.T, originX, originY, cellSize, TETROMINO_COLORS.T)
}

export function drawTetrominoS(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  drawCells(ctx, TETROMINO_CELLS.S, originX, originY, cellSize, TETROMINO_COLORS.S)
}

export function drawTetrominoZ(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  drawCells(ctx, TETROMINO_CELLS.Z, originX, originY, cellSize, TETROMINO_COLORS.Z)
}

export function drawTetrominoJ(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  drawCells(ctx, TETROMINO_CELLS.J, originX, originY, cellSize, TETROMINO_COLORS.J)
}

export function drawTetrominoL(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  drawCells(ctx, TETROMINO_CELLS.L, originX, originY, cellSize, TETROMINO_COLORS.L)
}

const DRAWERS: Record<
  TetKind,
  (ctx: CanvasRenderingContext2D, ox: number, oy: number, cellSize?: number) => void
> = {
  I: drawTetrominoI,
  O: drawTetrominoO,
  T: drawTetrominoT,
  S: drawTetrominoS,
  Z: drawTetrominoZ,
  J: drawTetrominoJ,
  L: drawTetrominoL,
}

export function drawTetromino(
  ctx: CanvasRenderingContext2D,
  kind: TetKind,
  originX: number,
  originY: number,
  cellSize: number = GRID,
): void {
  DRAWERS[kind](ctx, originX, originY, cellSize)
}

export function getPieceSizeCells(kind: TetKind): { w: number; h: number } {
  const cells = TETROMINO_CELLS[kind]
  let maxX = 0
  let maxY = 0
  for (const c of cells) {
    maxX = Math.max(maxX, c.x)
    maxY = Math.max(maxY, c.y)
  }
  return { w: maxX + 1, h: maxY + 1 }
}
