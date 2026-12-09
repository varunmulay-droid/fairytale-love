/**
 * Shared, render-free scroll state. The scroll system writes it once per frame;
 * every 3D scene reads it inside useFrame without triggering React renders.
 */

export const CHAPTER_COUNT = 5

export const scrollState = {
  /** 0..1 across the whole page */
  progress: 0,
  /** continuous 0..4 — integer part is the active chapter */
  chapterFloat: 0,
}

/** Scroll offsets (px) where chapter i becomes active. [0] = 0, [CHAPTER_COUNT] = max scroll. */
export const chapterBounds = new Array<number>(CHAPTER_COUNT + 1).fill(0)

export function updateScrollState(scrollY: number, maxScroll: number) {
  scrollState.progress =
    maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0

  const last = CHAPTER_COUNT - 1
  const y = Math.min(Math.max(scrollY, 0), chapterBounds[CHAPTER_COUNT])
  let cf = last
  for (let i = 0; i < last; i++) {
    const a = chapterBounds[i]
    const b = chapterBounds[i + 1]
    if (y < b) {
      cf = i + (y - a) / Math.max(1, b - a)
      break
    }
  }
  scrollState.chapterFloat = Math.max(0, Math.min(last, cf))
}

/** The chapter that should currently be mounted (0..CHAPTER_COUNT-1). */
export function activeChapter(): number {
  return Math.min(CHAPTER_COUNT - 1, Math.floor(scrollState.chapterFloat))
}

/** 0..1 progress inside chapter `index`, clamped. */
export function chapterLocalProgress(index: number): number {
  return Math.min(1, Math.max(0, scrollState.chapterFloat - index))
}

/** Smooth in-out easing for camera paths. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/** Clamps a value into 0..1. */
export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

/** Remaps `v` from the range [a, b] into 0..1, clamped. */
export function remap01(v: number, a: number, b: number): number {
  return clamp01((v - a) / (b - a))
}
