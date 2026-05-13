import { BACKING_SCALE_MIN } from './constants'

/**
 * 高分缓冲、一倍呈现：backing 至少 2× 逻辑尺寸，并与 devicePixelRatio 取大。
 * 之后在已 scale 的坐标系中按逻辑像素绘制即可。
 */
export function setupHiDpiCanvas(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number,
): CanvasRenderingContext2D {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  const ratio = Math.max(BACKING_SCALE_MIN, dpr)

  // 不在此写死 style 宽高：由外层 .canvas-shell 的 aspect-ratio + max 约束做「等比缩放」，
  // 否则在侧栏里 max-height 先压高度、宽度仍按逻辑像素时，会把格网拉成长方形。
  canvas.width = Math.max(1, Math.round(cssWidth * ratio))
  canvas.height = Math.max(1, Math.round(cssHeight * ratio))

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable')
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  return ctx
}
