/** 阶段 D：与《开发记录》一致的数值（重力由关卡系统 `levelSystem` 提供） */

/** DAS（Delayed Auto Shift）：按住左/右/下键后，到开始连发前的等待毫秒数 */
export const DAS_MS = 170

/** ARR（Auto Repeat Rate）：连发阶段每移动 1 格的间隔毫秒数 */
export const ARR_MS = 50

/** 锁定延迟：触底后允许微调/旋转的最长窗口（毫秒），超时即锁定到场地 */
export const LOCK_DELAY_MS = 500

/** move reset：单块在锁定窗口内，因成功移动/旋转而「重新拉满」锁定时长的最大次数；超过后计时不再被重置 */
export const LOCK_RESET_MAX = 15

/** 输入缓冲：过早按下方向键时，在多少毫秒内仍尝试执行一次该操作 */
export const INPUT_BUFFER_MS = 120

/** 消行后整段下移的动画时长（毫秒） */
export const LINE_CLEAR_ANIM_MS = 320
