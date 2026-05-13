import type { TetKind } from './tetrominoes'

const ALL: readonly TetKind[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export class Bag7 {
  private queue: TetKind[] = []

  constructor() {
    this.refill()
  }

  private refill(): void {
    this.queue.push(...shuffle([...ALL]))
  }

  next(): TetKind {
    if (this.queue.length === 0) this.refill()
    return this.queue.shift()!
  }

  peek(): TetKind {
    if (this.queue.length === 0) this.refill()
    return this.queue[0]!
  }

  reset(): void {
    this.queue = []
    this.refill()
  }
}
