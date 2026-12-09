import { useFairytale } from '../state/store'
import { scrollToChapter } from '../scroll/SmoothScroll'
import { CHAPTERS } from '../story/chapters'

/** Quiet chapter navigation, docked to the right edge (bottom on phones). */
export default function ChapterDots() {
  const started = useFairytale((s) => s.started)
  const chapter = useFairytale((s) => s.chapter)
  if (!started) return null

  return (
    <nav className="dots" aria-label="Chapters">
      {CHAPTERS.map((c, i) => (
        <button
          key={c.id}
          type="button"
          className={i === chapter ? 'dot is-active' : 'dot'}
          title={c.title}
          aria-label={`Chapter ${c.numeral}: ${c.title}`}
          onClick={() => scrollToChapter(i)}
        />
      ))}
    </nav>
  )
}
