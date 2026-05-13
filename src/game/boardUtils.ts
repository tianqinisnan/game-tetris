import { BOARD_ROWS, BUFFER_ROWS, GAME_COLS } from './constants'
import type { TetKind } from './tetrominoes'
import { getAbsoluteCells } from './srs'

export type Board = (TetKind | null)[][]

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: GAME_COLS }, () => null as TetKind | null),
  )
}

export function pieceFits(board: Board, kind: TetKind, rot: number, px: number, py: number): boolean {
  const cells = getAbsoluteCells(kind, rot, px, py)
  for (const c of cells) {
    if (c.x < 0 || c.x >= GAME_COLS || c.y >= BOARD_ROWS) return false
    if (c.y >= 0 && board[c.y]![c.x]) return false
  }
  return true
}

export function canMoveDown(board: Board, kind: TetKind, rot: number, px: number, py: number): boolean {
  return pieceFits(board, kind, rot, px, py + 1)
}

export function mergePiece(
  board: Board,
  kind: TetKind,
  rot: number,
  px: number,
  py: number,
): void {
  for (const c of getAbsoluteCells(kind, rot, px, py)) {
    if (c.y >= 0 && c.y < BOARD_ROWS && c.x >= 0 && c.x < GAME_COLS) {
      board[c.y]![c.x] = kind
    }
  }
}

/** 返回消除的行数 n；消除后上方整体下移，顶部补空行 */
export function clearFullLines(board: Board): number {
  const kept: (TetKind | null)[][] = []
  let cleared = 0
  for (let y = 0; y < BOARD_ROWS; y += 1) {
    const row = board[y]!
    if (row.every((c) => c !== null)) cleared += 1
    else kept.push([...row])
  }
  const emptyCount = BOARD_ROWS - kept.length
  for (let y = 0; y < emptyCount; y += 1) {
    board[y] = Array.from({ length: GAME_COLS }, () => null as TetKind | null)
  }
  for (let i = 0; i < kept.length; i += 1) {
    board[emptyCount + i] = kept[i]!
  }
  return cleared
}

export function hasOverflowInBuffer(board: Board): boolean {
  for (let y = 0; y < BUFFER_ROWS; y += 1) {
    for (let x = 0; x < GAME_COLS; x += 1) {
      if (board[y]![x]) return true
    }
  }
  return false
}

export function lineClearScore(n: number): number {
  return 10 * n + n * (n - 1)
}

/** 返回当前所有「已满」行的逻辑行号（升序） */
export function findFullRows(board: Board): number[] {
  const rows: number[] = []
  for (let y = 0; y < BOARD_ROWS; y += 1) {
    if (board[y]!.every((c) => c !== null)) rows.push(y)
  }
  return rows
}
