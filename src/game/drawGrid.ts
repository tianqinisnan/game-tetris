import { GRID } from './constants'

export type DrawGridOptions = {
  /** 一格的边长（逻辑像素），默认 `GRID` */
  cellSize?: number
  strokeStyle?: string
  lineWidth?: number
}

/**
 * 在已应用 HiDPI 变换的 ctx 上绘制网格，间距为 1 格（`cellSize`）。
 */
export function drawGrid(
  ctx: CanvasRenderingContext2D,
  colCount: number,
  rowCount: number,
  options?: DrawGridOptions,
): void {
  const cell = options?.cellSize ?? GRID
  const w = colCount * cell
  const h = rowCount * cell

  ctx.save()
  ctx.beginPath()
  ctx.strokeStyle = options?.strokeStyle ?? 'rgba(255, 255, 255, 0.12)'
  ctx.lineWidth = options?.lineWidth ?? 1

  for (let c = 0; c <= colCount; c += 1) {
    const x = c * cell
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
  }
  for (let r = 0; r <= rowCount; r += 1) {
    const y = r * cell
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
  }
  ctx.stroke()
  ctx.restore()
}
