import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scrubbed GSAP timeline that fades a fixed overlay in as its anchor section
 * scrolls into view, and out again as it leaves (hold: true keeps it on screen
 * for the finale).
 */
export function useChapterReveal(triggerId: string, hold = false) {
  const elRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = elRef.current
    const trigger = document.getElementById(triggerId)
    if (!el || !trigger) return

    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll('.reveal-line')
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger,
          // 'top 70%' → 'bottom 45%': each chapter's text fades out almost
          // completely before the next one begins (they share the same spot)
          start: 'top 70%',
          end: hold ? 'center 40%' : 'bottom 45%',
          scrub: 0.7,
        },
      })
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 64 },
        { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power2.out' },
      )
      if (lines.length > 0) {
        tl.fromTo(
          lines,
          { autoAlpha: 0, y: 26 },
          { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.07, ease: 'power2.out' },
          '<0.05',
        )
      }
      if (!hold) {
        tl.to(el, { autoAlpha: 0, y: -46, duration: 0.26, ease: 'power2.in' }, '+=0.34')
      }
    }, el)

    return () => ctx.revert()
  }, [triggerId, hold])

  return elRef
}
