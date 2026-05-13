/** 逻辑像素下一格的边长；两画布共用 */
export const GRID = 32

/** 与 devicePixelRatio 取 max，保证 backing ≥ 2 倍逻辑尺寸 */
export const BACKING_SCALE_MIN = 2

export const GAME_COLS = 10
/** 画布可见行数（与逻辑场地下部 20 行对应） */
export const GAME_ROWS = 20
export const GAME_CSS_W = GAME_COLS * GRID
export const GAME_CSS_H = GAME_ROWS * GRID

/** 顶部缓冲行（逻辑坐标 0..BUFFER_ROWS-1），可见区从 BUFFER_ROWS 起 */
export const BUFFER_ROWS = 4
/** 逻辑总行数：缓冲 + 可见 */
export const BOARD_ROWS = BUFFER_ROWS + GAME_ROWS

/** 右侧：5 列 × 35 行 grid，用于竖向 7 槽（每槽 5 行）+ 网格对齐 */
export const PREVIEW_COLS = 5
export const PREVIEW_ROWS = 35
export const PREVIEW_CSS_W = PREVIEW_COLS * GRID
export const PREVIEW_CSS_H = PREVIEW_ROWS * GRID

/** 左侧「下一块」预览区（5×5 grid） */
export const NEXT_COLS = 5
export const NEXT_ROWS = 5
export const NEXT_CSS_W = NEXT_COLS * GRID
export const NEXT_CSS_H = NEXT_ROWS * GRID

/** 每个示例块占用的竖向 grid 行数（含上下留白对齐） */
export const PREVIEW_SLOT_ROW_SPAN = 5
