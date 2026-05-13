import { Bag7 } from './bag7'
import {
  Board,
  canMoveDown,
  clearFullLines,
  createEmptyBoard,
  findFullRows,
  hasOverflowInBuffer,
  lineClearScore,
  mergePiece,
  pieceFits,
} from './boardUtils'
import { BUFFER_ROWS } from './constants'
import { dropsNeededToAdvance, gravityMsForLevel } from './levelSystem'
import { getWallKicks, SRS_MINOS } from './srs'
import {
  ARR_MS,
  DAS_MS,
  INPUT_BUFFER_MS,
  LINE_CLEAR_ANIM_MS,
  LOCK_DELAY_MS,
  LOCK_RESET_MAX,
} from './timingConstants'
import type { TetKind } from './tetrominoes'

export type GamePhase = 'idle' | 'playing' | 'paused' | 'over'

export type ActivePiece = {
  kind: TetKind
  x: number
  y: number
  rot: number
}

type Dir = 'left' | 'right' | 'down'

type KeyBuffer = Partial<Record<Dir | 'rotate', number>>

/** 生成时水平位置（与 Guideline 接近）；竖直位置由 `getSpawnY` 按「整块落在可见区顶行及以下」计算 */
const SPAWN_X: Record<TetKind, number> = {
  I: 3,
  O: 3,
  T: 3,
  S: 3,
  Z: 3,
  J: 3,
  L: 3,
}

function getSpawnY(kind: TetKind): number {
  const cells = SRS_MINOS[kind][0]
  let minY = Infinity
  for (const c of cells) minY = Math.min(minY, c.y)
  return BUFFER_ROWS - minY
}

export type LineClearPaint = {
  fullRows: readonly number[]
  progress: number
}

export type GamePaintSnapshot = {
  phase: GamePhase
  board: Board
  active: ActivePiece | null
  score: number
  droppedCount: number
  level: number
  nextKind: TetKind
  lineClear: LineClearPaint | null
}

export class TetrisGame {
  phase: GamePhase = 'idle'

  board: Board = createEmptyBoard()

  active: ActivePiece | null = null

  private bag = new Bag7()

  score = 0

  droppedCount = 0

  private gravityMs = 0

  private locking = false

  private lockMsLeft = 0

  private lockResetsUsed = 0

  private leftHeld = false

  private rightHeld = false

  private downHeld = false

  private leftAccum = 0

  private rightAccum = 0

  private downAccum = 0

  private leftPhase: 'das' | 'arr' = 'das'

  private rightPhase: 'das' | 'arr' = 'das'

  private downPhase: 'das' | 'arr' = 'das'

  private keyBuffer: KeyBuffer = {}

  /** 消行动画：期间不生成新块、不处理活动块；accumMs 仅在 playing 时累加，paused 时冻结 */
  private lineClearAnim: { accumMs: number; durationMs: number; fullRows: number[] } | null = null

  level = 1

  private dropsInLevel = 0

  onChange?: () => void

  getSnapshot(): GamePaintSnapshot {
    let lineClear: LineClearPaint | null = null
    if (this.lineClearAnim) {
      const p = Math.min(1, this.lineClearAnim.accumMs / this.lineClearAnim.durationMs)
      lineClear = { fullRows: this.lineClearAnim.fullRows, progress: p }
    }
    return {
      phase: this.phase,
      board: this.board,
      active: this.active,
      score: this.score,
      droppedCount: this.droppedCount,
      level: this.level,
      nextKind: this.bag.peek(),
      lineClear,
    }
  }

  private emit(): void {
    this.onChange?.()
  }

  start(): void {
    if (this.phase !== 'idle' && this.phase !== 'over') return
    this.board = createEmptyBoard()
    this.bag.reset()
    this.score = 0
    this.droppedCount = 0
    this.level = 1
    this.dropsInLevel = 0
    this.lineClearAnim = null
    this.gravityMs = 0
    this.locking = false
    this.lockMsLeft = 0
    this.lockResetsUsed = 0
    this.phase = 'playing'
    this.spawnFromBag()
    this.emit()
    if (this.active === null) return
  }

  end(): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return
    this.phase = 'over'
    this.active = null
    this.locking = false
    this.lineClearAnim = null
    this.emit()
  }

  togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused'
      this.emit()
      return
    }
    if (this.phase === 'paused') {
      this.phase = 'playing'
      this.emit()
    }
  }

  setKey(code: string, down: boolean): void {
    if (this.phase !== 'playing') return
    if (code === 'ArrowLeft') {
      if (down) {
        this.rightHeld = false
        this.rightAccum = 0
        this.rightPhase = 'das'
        this.leftHeld = true
        this.leftAccum = 0
        this.leftPhase = 'das'
        if (!this.tryMove(-1, 0)) this.armBuffer('left')
      } else {
        this.leftHeld = false
        this.leftAccum = 0
        this.leftPhase = 'das'
      }
    }
    if (code === 'ArrowRight') {
      if (down) {
        this.leftHeld = false
        this.leftAccum = 0
        this.leftPhase = 'das'
        this.rightHeld = true
        this.rightAccum = 0
        this.rightPhase = 'das'
        if (!this.tryMove(1, 0)) this.armBuffer('right')
      } else {
        this.rightHeld = false
        this.rightAccum = 0
        this.rightPhase = 'das'
      }
    }
    if (code === 'ArrowDown') {
      if (down) {
        this.downHeld = true
        this.downAccum = 0
        this.downPhase = 'das'
        if (!this.tryMove(0, 1)) this.armBuffer('down')
      } else {
        this.downHeld = false
        this.downAccum = 0
        this.downPhase = 'das'
      }
    }
    if (code === 'ArrowUp' && down) {
      if (!this.rotateCW()) this.armBuffer('rotate')
    }
  }

  private armBuffer(key: keyof KeyBuffer): void {
    this.keyBuffer[key] = performance.now() + INPUT_BUFFER_MS
  }

  private consumeBuffers(): void {
    const t = performance.now()
    const keys: (keyof KeyBuffer)[] = ['left', 'right', 'down', 'rotate']
    for (const k of keys) {
      const exp = this.keyBuffer[k]
      if (exp === undefined) continue
      if (t > exp) {
        delete this.keyBuffer[k]
        continue
      }
      let ok = false
      if (k === 'left') ok = this.tryMove(-1, 0)
      else if (k === 'right') ok = this.tryMove(1, 0)
      else if (k === 'down') ok = this.tryMove(0, 1)
      else if (k === 'rotate') ok = this.rotateCW()
      if (ok) delete this.keyBuffer[k]
    }
  }

  tick(dt: number): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return

    if (this.lineClearAnim) {
      if (this.phase === 'playing') {
        this.lineClearAnim.accumMs += dt
      }
      if (this.lineClearAnim.accumMs >= this.lineClearAnim.durationMs) {
        clearFullLines(this.board)
        this.lineClearAnim = null
        if (hasOverflowInBuffer(this.board)) {
          this.phase = 'over'
          this.active = null
          this.emit()
          return
        }
        this.spawnFromBag()
        this.emit()
      }
      return
    }

    if (this.phase !== 'playing') return
    if (!this.active) return
    this.consumeBuffers()
    this.tickDasArr(dt)
    this.tickGravity(dt)
    this.tickLock(dt)
  }

  private tickDasArr(dt: number): void {
    if (this.leftHeld) {
      this.leftAccum += dt
      if (this.leftPhase === 'das') {
        if (this.leftAccum >= DAS_MS) {
          if (this.tryMove(-1, 0)) {
            this.leftAccum -= ARR_MS
            this.leftPhase = 'arr'
          }
        }
      } else {
        while (this.leftAccum >= ARR_MS) {
          if (!this.tryMove(-1, 0)) break
          this.leftAccum -= ARR_MS
        }
      }
    }
    if (this.rightHeld) {
      this.rightAccum += dt
      if (this.rightPhase === 'das') {
        if (this.rightAccum >= DAS_MS) {
          if (this.tryMove(1, 0)) {
            this.rightAccum -= ARR_MS
            this.rightPhase = 'arr'
          }
        }
      } else {
        while (this.rightAccum >= ARR_MS) {
          if (!this.tryMove(1, 0)) break
          this.rightAccum -= ARR_MS
        }
      }
    }
    if (this.downHeld) {
      this.downAccum += dt
      if (this.downPhase === 'das') {
        if (this.downAccum >= DAS_MS) {
          if (this.tryMove(0, 1)) {
            this.downAccum -= ARR_MS
            this.downPhase = 'arr'
          }
        }
      } else {
        while (this.downAccum >= ARR_MS) {
          if (!this.tryMove(0, 1)) break
          this.downAccum -= ARR_MS
        }
      }
    }
  }

  private tickGravity(dt: number): void {
    if (!this.active || this.locking) return
    const step = gravityMsForLevel(this.level)
    this.gravityMs += dt
    while (this.gravityMs >= step) {
      this.gravityMs -= step
      if (!this.tryMove(0, 1)) break
    }
  }

  private tickLock(dt: number): void {
    if (!this.active) return
    const grounded = !canMoveDown(this.board, this.active.kind, this.active.rot, this.active.x, this.active.y)
    if (!grounded) {
      this.locking = false
      this.lockMsLeft = 0
      return
    }
    if (!this.locking) {
      this.locking = true
      this.lockMsLeft = LOCK_DELAY_MS
    }
    this.lockMsLeft -= dt
    if (this.lockMsLeft <= 0) {
      this.lockPiece()
    }
  }

  private tryMove(dx: number, dy: number): boolean {
    const p = this.active
    if (!p) return false
    const nx = p.x + dx
    const ny = p.y + dy
    if (!pieceFits(this.board, p.kind, p.rot, nx, ny)) return false
    p.x = nx
    p.y = ny
    this.afterSuccessfulMotion(dx !== 0 || dy !== 0)
    return true
  }

  private rotateCW(): boolean {
    const p = this.active
    if (!p) return false
    const from = p.rot
    const to = (from + 1) % 4
    const kicks = getWallKicks(from, to, p.kind)
    for (const k of kicks) {
      const nx = p.x + k.dx
      const ny = p.y + k.dy
      if (pieceFits(this.board, p.kind, to, nx, ny)) {
        p.x = nx
        p.y = ny
        p.rot = to
        this.afterSuccessfulMotion(true)
        return true
      }
    }
    return false
  }

  private afterSuccessfulMotion(moved: boolean): void {
    const p = this.active
    if (!p) return
    const grounded = !canMoveDown(this.board, p.kind, p.rot, p.x, p.y)
    if (grounded && this.locking && moved && this.lockResetsUsed < LOCK_RESET_MAX) {
      this.lockMsLeft = LOCK_DELAY_MS
      this.lockResetsUsed += 1
    }
    if (!grounded) {
      this.locking = false
      this.lockMsLeft = 0
      this.lockResetsUsed = 0
    }
  }

  private lockPiece(): void {
    const p = this.active
    if (!p) return
    mergePiece(this.board, p.kind, p.rot, p.x, p.y)

    if (hasOverflowInBuffer(this.board)) {
      this.phase = 'over'
      this.active = null
      this.locking = false
      this.emit()
      return
    }

    const fullRows = findFullRows(this.board)
    const n = fullRows.length
    if (n > 0) this.score += lineClearScore(n)
    this.score += 1
    this.droppedCount += 1
    this.dropsInLevel += 1
    while (this.dropsInLevel >= dropsNeededToAdvance(this.level)) {
      this.dropsInLevel -= dropsNeededToAdvance(this.level)
      this.level += 1
    }

    this.active = null
    this.locking = false
    this.lockMsLeft = 0
    this.lockResetsUsed = 0
    this.gravityMs = 0

    if (n > 0) {
      this.lineClearAnim = {
        accumMs: 0,
        durationMs: LINE_CLEAR_ANIM_MS,
        fullRows: [...fullRows].sort((a, b) => a - b),
      }
      this.emit()
      return
    }

    this.spawnFromBag()
    this.emit()
  }

  private spawnFromBag(): void {
    const kind = this.bag.next()
    const x = SPAWN_X[kind]
    const y = getSpawnY(kind)
    const rot = 0
    if (!pieceFits(this.board, kind, rot, x, y)) {
      this.phase = 'over'
      this.active = null
      return
    }
    this.active = { kind, x, y, rot }
    this.locking = false
    this.lockMsLeft = 0
    this.lockResetsUsed = 0
  }
}
