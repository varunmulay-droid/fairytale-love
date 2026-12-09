import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import SkyDome from '../components/sky/SkyDome'
import Stars from '../components/sky/Stars'
import Fireflies from '../components/scene/Fireflies'
import GroundMist from '../components/scene/GroundMist'
import Storybook from '../components/book/Storybook'
import { MOODS } from '../config/palette'
import { useFairytale } from '../state/store'
import { cameraRig, snapCamera } from '../three/cameraRig'
import { chapterLocalProgress, easeInOut } from '../state/scroll'

const INDEX = 1

/**
 * Chapter II — the Book of Us: an ancient tome floating in the dark,
 * opening as you scroll, writing itself in golden light.
 */
export default function BookScene() {
  const quality = useFairytale((s) => s.quality)
  const low = quality === 'low'
  const mood = MOODS.book

  const floorGeo = useMemo(() => {
    const g = new THREE.CircleGeometry(30, 48)
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  const floorMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#0C0A14', roughness: 1 }),
    [],
  )
  useEffect(
    () => () => {
      floorGeo.dispose()
      floorMat.dispose()
    },
    [floorGeo, floorMat],
  )

  useEffect(() => {
    snapCamera(new THREE.Vector3(0, 3.5, 8.6), new THREE.Vector3(0, 2.0, 0))
  }, [])

  useFrame((state) => {
    const t = easeInOut(chapterLocalProgress(INDEX))
    const time = state.clock.elapsedTime
    cameraRig.position.set(
      Math.sin(t * Math.PI) * 1.5 + Math.sin(time * 0.21) * 0.25,
      THREE.MathUtils.lerp(3.5, 2.75, t) + Math.sin(time * 0.35) * 0.12,
      THREE.MathUtils.lerp(8.6, 5.3, t),
    )
    cameraRig.target.set(0, THREE.MathUtils.lerp(2.0, 2.2, t), 0)
  })

  return (
    <>
      <color attach="background" args={[mood.skyBottom]} />
      <fogExp2 attach="fog" args={[mood.fog, mood.fogDensity]} />
      <SkyDome mood={mood} />
      <Stars count={low ? 220 : 420} />

      <ambientLight intensity={0.3} color="#26203A" />
      <spotLight position={[3, 10, 4]} angle={0.5} penumbra={1} intensity={8} color="#E8B36B" decay={0} />
      <directionalLight position={[-6, 4, -6]} intensity={0.5} color="#5A6FB8" />

      <mesh geometry={floorGeo} material={floorMat} />
      <Storybook sceneIndex={INDEX} />
      <Fireflies count={low ? 70 : 130} area={[4.5, 2.4, 4.5]} yBase={0.8} color="#E8B36B" size={7} speed={0.6} />
      <GroundMist
        color="#3A3450"
        layers={[
          { y: 0.3, opacity: 0.3, size: 34 },
          { y: 0.9, opacity: 0.2, size: 40 },
        ]}
      />
    </>
  )
}
