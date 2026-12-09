import React from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { useStoryStore } from '../store/storyStore'

const Navigation: React.FC = () => {
  const { isPlaying, toggleAudio, currentChapter } = useStoryStore()
  return (
    <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 100, pointerEvents: 'none' }}>
      <span style={{ pointerEvents: 'auto', fontSize: '0.9rem', opacity: 0.7, textTransform: 'capitalize', color: '#E8D9C3' }}>{currentChapter}</span>
      <button onClick={toggleAudio} style={{ pointerEvents: 'auto', background: 'none', border: 'none', color: '#C5A36B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>
    </nav>
  )
}
export default Navigation
