import { Suspense } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import SceneManager from './SceneManager'
import CameraDirector from './CameraDirector'
import Effects from './Effects'
import { sharedTime } from './sharedTime'
import { useFairytale } from '../state/store'

/** Publishes the elapsed time into the shared clock uniform once per frame. */
function SharedClock() {
  useFrame((state) => {
    sharedTime.value = state.clock.elapsedTime
  })
  return null
}

/**
 * The single, persistent WebGL canvas behind the whole story.
 * Scenes mount and unmount inside it; the camera and post-processing
 * chain stay alive across chapters for seamless cinematic cuts.
 */
export default function Experience() {
  const setQuality = useFairytale((s) => s.setQuality)
  const setCanvasReady = useFairytale((s) => s.setCanvasReady)

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 55, near: 0.1, far: 600, position: [0, 3, 22] }}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        alpha: false,
        // stencil left at the driver default: some integrated-GPU drivers
        // misbehave with stencil-less contexts + MSAA post-processing
      }}
      onCreated={({ gl }) => {
        // tone mapping happens exactly once, inside the EffectComposer
        gl.toneMapping = THREE.NoToneMapping
        setCanvasReady()
      }}
    >
      <PerformanceMonitor
        // flipflops stops the quality tier oscillating back and forth —
        // every flip rebuilds particle systems, which itself causes lag
        flipflops={2}
        onDecline={() => setQuality('low')}
        onIncline={() => setQuality('high')}
      >
        <AdaptiveDpr />
        <Suspense fallback={null}>
          <SceneManager />
        </Suspense>
        <SharedClock />
        <CameraDirector />
        <Effects />
      </PerformanceMonitor>
    </Canvas>
  )
}
