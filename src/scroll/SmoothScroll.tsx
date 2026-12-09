import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  CHAPTER_COUNT,
  activeChapter,
  chapterBounds,
  updateScrollState,
} from '../state/scroll'
import { useFairytale } from '../state/store'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null

/** Smoothly scrolls the story to a chapter (used by the chapter dots and replay). */
export function scrollToChapter(index: number) {
  const target = Math.max(0, chapterBounds[index] + 2)
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      duration: 2.2,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
    })
  } else {
    window.scrollTo({ top: target, behavior: 'smooth' })
  }
}

/**
 * Owns the document's scroll:
 *  - renders the five invisible anchor sections that give the page its height
 *  - drives Lenis + ScrollTrigger so text reveals track real scroll
 *  - watches which chapter the reader is in and orchestrates the
 *    golden-veil scene swaps (see TransitionVeil + SceneManager)
 */
export default function SmoothScroll() {
  const anchorRefs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    // always start the story from the top, even after a reload
    window.history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lenis: Lenis | null = null

    if (!prefersReduced) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true })
      lenisInstance = lenis
      lenis.on('scroll', ScrollTrigger.update)
    }

    /** Recompute the scroll offsets where each chapter becomes active. */
    const measure = () => {
      const vh = window.innerHeight
      chapterBounds[0] = 0
      for (let i = 1; i < CHAPTER_COUNT; i++) {
        const el = anchorRefs.current[i]
        chapterBounds[i] = el ? Math.max(1, el.offsetTop - vh * 0.55) : i * 1200
      }
      chapterBounds[CHAPTER_COUNT] = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      updateScrollState(window.scrollY, chapterBounds[CHAPTER_COUNT])
      ScrollTrigger.refresh()
    }
    measure()
    if (document.fonts) document.fonts.ready.then(measure).catch(() => {})

    let swapTimer: ReturnType<typeof setTimeout> | undefined
    let revealTimer: ReturnType<typeof setTimeout> | undefined
    // the chapter the veil is currently covering a cut toward (null = idle)
    let pendingTarget: number | null = null

    /**
     * Runs every frame: refresh scroll state and drive the chapter state
     * machine. The veil covers the screen while `pendingTarget` differs from
     * the mounted chapter; the cut happens once, 540ms after the target last
     * changed — so skipping several chapters with the dots is one clean cut.
     */
    const tick = () => {
      updateScrollState(window.scrollY, chapterBounds[CHAPTER_COUNT])
      const s = useFairytale.getState()
      const target = activeChapter()

      if (target !== s.chapter) {
        if (!s.transitioning) s.setTransitioning(true)
        // only restart the countdown when the target itself changed —
        // resetting it every frame would mean it never fires
        if (pendingTarget !== target) {
          pendingTarget = target
          clearTimeout(swapTimer)
          swapTimer = setTimeout(() => {
            const cur = useFairytale.getState()
            const t = activeChapter()
            pendingTarget = null
            if (t !== cur.chapter) {
              cur.setChapter(t)
              clearTimeout(revealTimer)
              revealTimer = setTimeout(
                () => useFairytale.getState().setTransitioning(false),
                520,
              )
            } else {
              clearTimeout(revealTimer)
              revealTimer = setTimeout(
                () => useFairytale.getState().setTransitioning(false),
                240,
              )
            }
          }, 540)
        }
      } else if (s.transitioning && pendingTarget !== null) {
        // scrolled back to the mounted chapter mid-cut — lift the veil soon
        clearTimeout(swapTimer)
        pendingTarget = null
        clearTimeout(revealTimer)
        revealTimer = setTimeout(
          () => useFairytale.getState().setTransitioning(false),
          240,
        )
      }
    }

    const raf = (time: number) => lenis && lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onResize = () => measure()
    window.addEventListener('resize', onResize)

    // once the loading veil lifts, re-measure (the page was locked while loading)
    const unsubscribe = useFairytale.subscribe((s, prev) => {
      if (s.started && !prev.started) measure()
    })

    return () => {
      unsubscribe()
      window.removeEventListener('resize', onResize)
      gsap.ticker.remove(raf)
      gsap.ticker.remove(tick)
      clearTimeout(swapTimer)
      clearTimeout(revealTimer)
      lenis?.destroy()
      lenisInstance = null
    }
  }, [])

  return (
    <div className="scroll-anchors" aria-hidden="true">
      {Array.from({ length: CHAPTER_COUNT }).map((_, i) => (
        <section
          key={i}
          id={`anchor-${i}`}
          className={i === CHAPTER_COUNT - 1 ? 'anchor anchor-end' : 'anchor'}
          ref={(el) => {
            anchorRefs.current[i] = el
          }}
        />
      ))}
    </div>
  )
}
