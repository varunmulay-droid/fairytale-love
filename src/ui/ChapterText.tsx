import { useChapterReveal } from '../scroll/useChapterReveal'
import { useFairytale } from '../state/store'
import { CHAPTERS } from '../story/chapters'

/** The floating story text for chapters two to four (the finale has its own card). */
export default function ChapterText({ index }: { index: number }) {
  const started = useFairytale((s) => s.started)
  const elRef = useChapterReveal(`anchor-${index}`)
  if (!started) return null

  const chapter = CHAPTERS[index]

  return (
    <div ref={elRef} className="chapter-text">
      <p className="chapter-eyebrow reveal-line">
        Chapter {chapter.numeral} — {chapter.subtitle}
      </p>
      <h2 className="chapter-title reveal-line">{chapter.title}</h2>
      {chapter.lines.map((line) => (
        <p key={line} className="chapter-line reveal-line">
          {line}
        </p>
      ))}
    </div>
  )
}
