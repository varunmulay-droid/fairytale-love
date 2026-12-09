import { Heart, RotateCcw } from 'lucide-react'
import { useChapterReveal } from '../scroll/useChapterReveal'
import { scrollToChapter } from '../scroll/SmoothScroll'
import { useFairytale } from '../state/store'
import { FINALE_LETTER } from '../story/chapters'

/** Chapter five: the letter, the question, and the golden "Yes — forever". */
export default function FinaleUI() {
  const started = useFairytale((s) => s.started)
  const accepted = useFairytale((s) => s.finaleAccepted)
  const acceptFinale = useFairytale((s) => s.acceptFinale)
  const elRef = useChapterReveal('anchor-4', true)
  if (!started) return null

  return (
    <div ref={elRef} className="finale">
      <div className="finale-letter">
        <p className="finale-greeting reveal-line">{FINALE_LETTER.greeting}</p>
        <p className="finale-body reveal-line">{FINALE_LETTER.body}</p>
        <p className="finale-sign reveal-line">
          {FINALE_LETTER.sign}
          <span className="finale-signature">{FINALE_LETTER.signature}</span>
        </p>
      </div>

      {!accepted ? (
        <div className="finale-ask reveal-line">
          <p className="finale-question">{FINALE_LETTER.question}</p>
          <button type="button" className="btn-yes" onClick={acceptFinale}>
            <Heart size={18} strokeWidth={1.8} aria-hidden="true" />
            {FINALE_LETTER.yes}
          </button>
        </div>
      ) : (
        <div className="finale-ask is-accepted">
          <p className="afterglow">{FINALE_LETTER.afterglow}</p>
          <button type="button" className="btn-replay" onClick={() => scrollToChapter(0)}>
            <RotateCcw size={16} strokeWidth={1.8} aria-hidden="true" />
            {FINALE_LETTER.replay}
          </button>
        </div>
      )}
    </div>
  )
}
