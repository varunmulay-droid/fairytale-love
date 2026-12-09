import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useStoryStore } from '../store/storyStore'

const chapters = {
  beginning: { title: 'Chapter One: The Beginning', subtitle: 'Where Our Story Started', content: ['In a world filled with ordinary moments, something extraordinary was waiting to happen...', '[Your personal story about how you met goes here]'] }
}

const ChapterPage: React.FC<{ chapterId: string }> = ({ chapterId }) => {
  const { currentPage, nextPage, previousPage } = useStoryStore()
  const chapter = chapters[chapterId as keyof typeof chapters]
  if (!chapter) return null
  return (
    <div style={{ width: '100%', height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: '#171B26' }}>
      <h2 className="chapter-title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{chapter.title}</h2>
      <p className="emotional-text">{chapter.subtitle}</p>
      <div style={{ background: 'rgba(232, 217, 195, 0.05)', border: '1px solid rgba(197, 163, 107, 0.2)', borderRadius: '8px', padding: '3rem', maxWidth: '600px', margin: '2rem 0' }}>
        <p className="body-text" style={{ fontSize: '1.3rem', lineHeight: '2' }}>{chapter.content[currentPage]}</p>
      </div>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <button onClick={previousPage} disabled={currentPage === 0} className="btn-primary" style={{ padding: '0.5rem 1rem' }}><ChevronLeft size={18} /></button>
        <button onClick={nextPage} disabled={currentPage >= chapter.content.length - 1} className="btn-primary" style={{ padding: '0.5rem 1rem' }}><ChevronRight size={18} /></button>
      </div>
    </div>
  )
}
export default ChapterPage
