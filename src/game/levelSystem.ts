/**
 * 关卡与重力（阶段 E）
 * - 升级：按「本关内已锁定块数」累计，达到阈值后进关并清零计数。
 * - 阈值随关卡升高而变大（每关比上一关多 3 块）。
 * - 重力：第 1 关基准 1000ms/格，每升一级乘以系数，不低于下限。
 */

/** 第 1 关自然重力（毫秒/格） */
export const GRAVITY_BASE_MS = 1000

/** 重力速度下限（毫秒/格），再快则不再缩短间隔 */
export const GRAVITY_MIN_MS = 180

/** 每升一级重力间隔乘数（小于 1 表示更快） */
export const GRAVITY_PER_LEVEL_MULT = 0.92

/**
 * 当前关卡 `level`（从 1 起）下，再锁定多少块可升到下一关。
 * 第 1→2 关需 10 块，之后每关 +3：10, 13, 16, 19…
 */
export function dropsNeededToAdvance(level: number): number {
  return 7 + level * 3
}

export function gravityMsForLevel(level: number): number {
  const raw = GRAVITY_BASE_MS * Math.pow(GRAVITY_PER_LEVEL_MULT, Math.max(0, level - 1))
  return Math.max(GRAVITY_MIN_MS, Math.round(raw))
}
