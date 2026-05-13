import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  GAME_CSS_H,
  GAME_CSS_W,
  NEXT_CSS_H,
  NEXT_CSS_W,
  PREVIEW_CSS_H,
  PREVIEW_CSS_W,
} from '../game/constants'
import { paintAllCanvases } from '../game/paintScenes'
import { createEmptyBoard } from '../game/boardUtils'
import { TetrisGame, type GamePaintSnapshot } from '../game/tetrisGame'

function emptySnapshot(): GamePaintSnapshot {
  return {
    phase: 'idle',
    board: createEmptyBoard(),
    active: null,
    score: 0,
    droppedCount: 0,
    level: 1,
    nextKind: 'T',
    lineClear: null,
  }
}

export function HomePage() {
  const gameCanvasRef = useRef<HTMLCanvasElement>(null)
  const nextCanvasRef = useRef<HTMLCanvasElement>(null)
  const piecesCanvasRef = useRef<HTMLCanvasElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<TetrisGame | null>(null)
  if (gameRef.current === null) {
    gameRef.current = new TetrisGame()
  }
  const rafRef = useRef<number>(0)
  const lastTsRef = useRef<number>(0)

  const [snapshot, setSnapshot] = useState<GamePaintSnapshot>(() => gameRef.current!.getSnapshot())

  const syncUi = useCallback((s: GamePaintSnapshot) => {
    setSnapshot((prev) => {
      const a = prev.active
      const b = s.active
      const activeSame =
        a === b ||
        (a !== null &&
          b !== null &&
          a.x === b.x &&
          a.y === b.y &&
          a.rot === b.rot &&
          a.kind === b.kind)
      if (
        prev.phase === s.phase &&
        prev.score === s.score &&
        prev.droppedCount === s.droppedCount &&
        prev.level === s.level &&
        prev.nextKind === s.nextKind &&
        activeSame
      ) {
        return prev
      }
      return s
    })
  }, [])

  useLayoutEffect(() => {
    const g = gameRef.current
    if (!g) return
    g.onChange = () => {
      syncUi(g.getSnapshot())
    }
    return () => {
      g.onChange = undefined
    }
  }, [syncUi])

  useEffect(() => {
    const g = gameRef.current
    if (!g) return

    const loop = (t: number) => {
      rafRef.current = requestAnimationFrame(loop)
      const last = lastTsRef.current || t
      lastTsRef.current = t
      const dt = Math.min(50, Math.max(0, t - last))

      if (g.phase === 'playing' || g.phase === 'paused') {
        g.tick(dt)
      }

      const snap = g.getSnapshot()
      paintAllCanvases(
        gameCanvasRef.current,
        nextCanvasRef.current,
        piecesCanvasRef.current,
        snap,
      )
      syncUi(snap)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(rafRef.current)
    }
  }, [syncUi])

  useLayoutEffect(() => {
    const g = gameRef.current
    paintAllCanvases(
      gameCanvasRef.current,
      nextCanvasRef.current,
      piecesCanvasRef.current,
      g?.getSnapshot() ?? emptySnapshot(),
    )
    const onResize = () => {
      paintAllCanvases(
        gameCanvasRef.current,
        nextCanvasRef.current,
        piecesCanvasRef.current,
        gameRef.current?.getSnapshot() ?? emptySnapshot(),
      )
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const handleStart = useCallback(() => {
    gameRef.current?.start()
    mainRef.current?.focus()
  }, [])

  const handleEnd = useCallback(() => {
    gameRef.current?.end()
  }, [])

  const handlePauseToggle = useCallback(() => {
    gameRef.current?.togglePause()
  }, [])

  const phase = snapshot.phase
  const canStart = phase === 'idle' || phase === 'over'
  const canEnd = phase === 'playing' || phase === 'paused'
  const canPause = phase === 'playing' || phase === 'paused'
  const isPaused = phase === 'paused'

  return (
    <div className="page">
      <header className="toolbar">
        <div className="toolbar__left toolbar__actions">
          <button type="button" disabled={!canStart} onClick={handleStart}>
            开始
          </button>
          <button type="button" disabled={!canEnd} onClick={handleEnd}>
            结束
          </button>
          <button type="button" disabled={!canPause} onClick={handlePauseToggle}>
            {isPaused ? '继续游戏' : '暂停游戏'}
          </button>
        </div>
        <div className="toolbar__center" aria-live="polite">
          第 {snapshot.level} 关
        </div>
        <div className="toolbar__right toolbar__stats">
          <span>得分：{snapshot.score}</span>
          <span>掉落块：{snapshot.droppedCount}</span>
        </div>
      </header>

      <div
        ref={mainRef}
        className="page__main"
        role="application"
        tabIndex={0}
        aria-label="游戏区，使用方向键操作"
        onKeyDown={(e) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) return
          e.preventDefault()
          gameRef.current?.setKey(e.key, true)
        }}
        onKeyUp={(e) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(e.key)) return
          e.preventDefault()
          gameRef.current?.setKey(e.key, false)
        }}
      >
        <aside className="next-strip">
          <div className="next-strip__frame">
            <div
              className="canvas-shell canvas-shell--next"
              style={{ aspectRatio: `${NEXT_CSS_W} / ${NEXT_CSS_H}` }}
            >
              <canvas
                ref={nextCanvasRef}
                className="canvas canvas--next"
                aria-label="下一个方块"
              />
            </div>
          </div>
        </aside>

        <main className="game-area">
          <div className="game-area__frame">
            <div
              className="canvas-shell canvas-shell--game"
              style={{ aspectRatio: `${GAME_CSS_W} / ${GAME_CSS_H}` }}
            >
              <canvas
                ref={gameCanvasRef}
                className="canvas canvas--game"
                aria-label="游戏主画面"
              />
            </div>
          </div>
        </main>

        <aside className="pieces-strip">
          <div className="pieces-strip__frame">
            <div
              className="canvas-shell canvas-shell--preview"
              style={{ aspectRatio: `${PREVIEW_CSS_W} / ${PREVIEW_CSS_H}` }}
            >
              <canvas
                ref={piecesCanvasRef}
                className="canvas canvas--pieces"
                aria-label="七种方块展示区域"
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
