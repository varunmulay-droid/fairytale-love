import React, { useEffect } from 'react'
import { useStoryStore } from './store/storyStore'
import ForestScene from './scenes/ForestScene'
import BookScene from './scenes/BookScene'
import ChapterPage from './components/ChapterPage'
import MemoryScene from './scenes/MemoryScene'
import CastleScene from './scenes/CastleScene'
import FinalScene from './scenes/FinalScene'
import Navigation from './components/Navigation'
import './styles/global.css'

const App: React.FC = () => {
  const { currentChapter, isLoading, setLoading } = useStoryStore()

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [setLoading])

  if (isLoading) {
    return (
      <div className="loading-screen">
        <h1 className="chapter-title">A Story Written in the Stars</h1>
        <p className="body-text">Preparing your fairytale...</p>
      </div>
    )
  }

  const renderScene = () => {
    switch (currentChapter) {
      case 'entrance': return <ForestScene />
      case 'storybook': return <BookScene />
      case 'beginning': return <ChapterPage chapterId="beginning" />
      case 'memories': return <MemoryScene />
      case 'tomorrows': return <CastleScene />
      case 'final': return <FinalScene />
      default: return <ForestScene />
    }
  }

  return (
    <>
      <Navigation />
      <main className="scene-container">
        {renderScene()}
      </main>
    </>
  )
}

export default App
