import { setupHiDpiCanvas } from './canvasHiDpi'
import {
  BUFFER_ROWS,
  GAME_COLS,
  GAME_CSS_H,
  GAME_CSS_W,
  GAME_ROWS,
  GRID,
  NEXT_COLS,
  NEXT_CSS_H,
  NEXT_CSS_W,
  NEXT_ROWS,
  PREVIEW_COLS,
  PREVIEW_CSS_H,
  PREVIEW_CSS_W,
  PREVIEW_ROWS,
  PREVIEW_SLOT_ROW_SPAN,
} from './constants'
import { drawGrid } from './drawGrid'
import type { GamePaintSnapshot } from './tetrisGame'
import { getAbsoluteCells } from './srs'
import { type TetKind, drawTetromino, getPieceSizeCells, TETROMINO_COLORS } from './tetrominoes'

const BOARD_BG = '#0d0f14'

const PREVIEW_ORDER: TetKind[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']

function easeOutCubic(t: number): number {
  const u = 1 - Math.min(1, Math.max(0, t))
  return 1 - u * u * u
}

function countClearedRowsBelow(logicalRow: number, fullRows: readonly number[]): number {
  let n = 0
  for (const f of fullRows) {
    if (f > logicalRow) n += 1
  }
  return n
}

function drawLockedCell(
  ctx: CanvasRenderingContext2D,
  col: number,
  rowOnCanvas: number,
  kind: TetKind,
  alpha = 1,
): void {
  const gap = 1
  const x = col * GRID + gap
  const y = rowOnCanvas * GRID + gap
  const s = GRID - gap * 2
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = TETROMINO_COLORS[kind]
  ctx.fillRect(x, y, s, s)
  ctx.restore()
}

/** 画布行坐标可为小数，用于消行下落动画 */
function drawLockedCellFloat(
  ctx: CanvasRenderingContext2D,
  col: number,
  rowOnCanvasFloat: number,
  kind: TetKind,
  alpha = 1,
): void {
  const gap = 1
  const x = col * GRID + gap
  const y = rowOnCanvasFloat * GRID + gap
  const s = GRID - gap * 2
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = TETROMINO_COLORS[kind]
  ctx.fillRect(x, y, s, s)
  ctx.restore()
}

export function paintGameBoard(canvas: HTMLCanvasElement | null, snapshot: GamePaintSnapshot): void {
  if (!canvas) return
  const ctx = setupHiDpiCanvas(canvas, GAME_CSS_W, GAME_CSS_H)
  ctx.fillStyle = BOARD_BG
  ctx.fillRect(0, 0, GAME_CSS_W, GAME_CSS_H)
  drawGrid(ctx, GAME_COLS, GAME_ROWS, { cellSize: GRID })

  const { board, active, lineClear } = snapshot

  for (let vr = 0; vr < GAME_ROWS; vr += 1) {
    const logicalRow = vr + BUFFER_ROWS
    const row = board[logicalRow]!
    for (let c = 0; c < GAME_COLS; c += 1) {
      const cell = row[c]
      if (!cell) continue

      if (lineClear && lineClear.fullRows.includes(logicalRow)) {
        const p = lineClear.progress
        const fadeStart = 0.35
        const alpha = p <= fadeStart ? 1 : Math.max(0, 1 - (p - fadeStart) / (1 - fadeStart))
        drawLockedCell(ctx, c, vr, cell, alpha)
        continue
      }

      if (lineClear && lineClear.fullRows.length > 0) {
        const eased = easeOutCubic(lineClear.progress)
        const delta = countClearedRowsBelow(logicalRow, lineClear.fullRows)
        if (delta > 0) {
          const targetLr = logicalRow + delta
          const visualLr = logicalRow + (targetLr - logicalRow) * eased
          const yCanvas = visualLr - BUFFER_ROWS
          drawLockedCellFloat(ctx, c, yCanvas, cell, 1)
          continue
        }
      }

      drawLockedCell(ctx, c, vr, cell, 1)
    }
  }

  if (active && !lineClear) {
    const cells = getAbsoluteCells(active.kind, active.rot, active.x, active.y)
    for (const cell of cells) {
      if (cell.y < BUFFER_ROWS || cell.y >= BUFFER_ROWS + GAME_ROWS) continue
      const vr = cell.y - BUFFER_ROWS
      drawLockedCell(ctx, cell.x, vr, active.kind, 1)
    }
  }
}

export function paintNextPreview(canvas: HTMLCanvasElement | null, kind: TetKind): void {
  if (!canvas) return
  const ctx = setupHiDpiCanvas(canvas, NEXT_CSS_W, NEXT_CSS_H)
  ctx.fillStyle = BOARD_BG
  ctx.fillRect(0, 0, NEXT_CSS_W, NEXT_CSS_H)
  drawGrid(ctx, NEXT_COLS, NEXT_ROWS, { cellSize: GRID })
  const { w, h } = getPieceSizeCells(kind)
  const colOffset = Math.floor((NEXT_COLS - w) / 2)
  const rowOffset = Math.floor((NEXT_ROWS - h) / 2)
  drawTetromino(ctx, kind, colOffset * GRID, rowOffset * GRID, GRID)
}

export function paintPreviewColumn(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return
  const ctx = setupHiDpiCanvas(canvas, PREVIEW_CSS_W, PREVIEW_CSS_H)
  ctx.fillStyle = BOARD_BG
  ctx.fillRect(0, 0, PREVIEW_CSS_W, PREVIEW_CSS_H)
  drawGrid(ctx, PREVIEW_COLS, PREVIEW_ROWS, { cellSize: GRID })

  const slotPx = PREVIEW_SLOT_ROW_SPAN * GRID

  PREVIEW_ORDER.forEach((kind, index) => {
    const { w, h } = getPieceSizeCells(kind)
    const colOffsetCells = Math.floor((PREVIEW_COLS - w) / 2)
    const rowOffsetCells = Math.floor((PREVIEW_SLOT_ROW_SPAN - h) / 2)
    const ox = colOffsetCells * GRID
    const oy = index * slotPx + rowOffsetCells * GRID
    drawTetromino(ctx, kind, ox, oy, GRID)
  })
}

export function paintAllCanvases(
  game: HTMLCanvasElement | null,
  next: HTMLCanvasElement | null,
  preview: HTMLCanvasElement | null,
  snapshot: GamePaintSnapshot,
): void {
  paintGameBoard(game, snapshot)
  paintNextPreview(next, snapshot.nextKind)
  paintPreviewColumn(preview)
}
