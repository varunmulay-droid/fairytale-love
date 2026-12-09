import { useEffect } from 'react'
import Experience from './three/Experience'
import SmoothScroll from './scroll/SmoothScroll'
import LoadingScreen from './ui/LoadingScreen'
import TitleCard from './ui/TitleCard'
import ChapterText from './ui/ChapterText'
import ChapterDots from './ui/ChapterDots'
import FinaleUI from './ui/FinaleUI'
import TransitionVeil from './ui/TransitionVeil'
import { useFairytale } from './state/store'

export default function App() {
  const started = useFairytale((s) => s.started)
  const canvasReady = useFairytale((s) => s.canvasReady)

  // lock the page while the opening veil is up
  useEffect(() => {
    document.documentElement.classList.toggle('is-loading', !started)
  }, [started])

  // lift the veil shortly after the first WebGL frame
  useEffect(() => {
    if (!canvasReady) return
    const t = setTimeout(() => useFairytale.getState().begin(), 1500)
    return () => clearTimeout(t)
  }, [canvasReady])

  return (
    <div className="app-root">
      <div className="canvas-holder" aria-hidden="true">
        <Experience />
      </div>

      <SmoothScroll />

      {started && (
        <>
          <TitleCard />
          <ChapterText index={1} />
          <ChapterText index={2} />
          <ChapterText index={3} />
          <FinaleUI />
          <ChapterDots />
        </>
      )}

      <TransitionVeil />
      <LoadingScreen />
    </div>
  )
}
