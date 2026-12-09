import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ChevronDown } from 'lucide-react'
import { useFairytale } from '../state/store'

gsap.registerPlugin(ScrollTrigger)

/** Chapter zero's opening title, floating over the enchanted forest. */
export default function TitleCard() {
  const started = useFairytale((s) => s.started)
  const cardRef = useRef<HTMLDivElement | null>(null)

  // fades away as soon as the reader begins to scroll
  useEffect(() => {
    if (!started) return
    const el = cardRef.current
    const trigger = document.getElementById('anchor-0')
    if (!el || !trigger) return

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: { trigger, start: 'top top', end: '+=72%', scrub: 0.6 },
        })
        .to(el, { autoAlpha: 0, y: -70, ease: 'power1.in' })
    }, el)
    return () => ctx.revert()
  }, [started])

  if (!started) return null

  return (
    <div ref={cardRef} className="title-card">
      <p className="eyebrow">A fairytale in five chapters</p>
      <h1 className="script-title">For Shravani</h1>
      <p className="subtitle">a little world, created just for you</p>
      <div className="scroll-hint">
        <span>scroll to begin the story</span>
        <ChevronDown size={20} strokeWidth={1.5} aria-hidden="true" />
      </div>
    </div>
  )
}
