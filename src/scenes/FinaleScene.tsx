import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import SkyDome from '../components/sky/SkyDome'
import Stars from '../components/sky/Stars'
import Fireflies from '../components/scene/Fireflies'
import GoldenHeart from '../components/finale/GoldenHeart'
import { MOODS } from '../config/palette'
import { useFairytale } from '../state/store'
import { cameraRig, snapCamera } from '../three/cameraRig'
import { chapterLocalProgress, easeInOut } from '../state/scroll'
import * as THREE from 'three'

const INDEX = 4

/**
 * Chapter V — forever, together: a beating golden heart hanging in a sky
 * full of stars, wrapped in a drifting galaxy of particles that gathers
 * into a great heart the moment she says yes.
 */
export default function FinaleScene() {
  const quality = useFairytale((s) => s.quality)
  const low = quality === 'low'
  const mood = MOODS.finale

  useEffect(() => {
    snapCamera(new THREE.Vector3(0, 2.0, 12.5), new THREE.Vector3(0, 3.4, 0))
  }, [])

  useFrame((state) => {
    const t = easeInOut(chapterLocalProgress(INDEX))
    const time = state.clock.elapsedTime
    cameraRig.position.set(
      Math.sin(time * 0.12) * 0.5,
      THREE.MathUtils.lerp(2.0, 3.3, t) + Math.sin(time * 0.3) * 0.15,
      THREE.MathUtils.lerp(12.5, 19, t),
    )
    cameraRig.target.set(0, 3.4 + Math.sin(time * 0.2) * 0.1, 0)
  })

  return (
    <>
      <color attach="background" args={[mood.skyBottom]} />
      <fogExp2 attach="fog" args={[mood.fog, mood.fogDensity]} />
      <SkyDome mood={mood} />
      <Stars count={low ? 1200 : 2200} />

      <ambientLight intensity={0.55} color="#33406E" />
      <directionalLight position={[16, 24, -30]} intensity={0.7} color="#CFE0FF" />

      <GoldenHeart position={[0, 3.4, 0]} count={low ? 800 : 1500} />
      <Fireflies
        count={low ? 140 : 260}
        area={[18, 5, 14]}
        yBase={0.3}
        color="#FFD98C"
        size={9}
        speed={0.45}
      />
    </>
  )
}
