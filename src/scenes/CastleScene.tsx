import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import SkyDome from '../components/sky/SkyDome'
import Stars from '../components/sky/Stars'
import Moon from '../components/sky/Moon'
import Fireflies from '../components/scene/Fireflies'
import Lake from '../components/water/Lake'
import Castle from '../components/castle/Castle'
import { MOODS } from '../config/palette'
import { useFairytale } from '../state/store'
import { cameraRig, snapCamera } from '../three/cameraRig'
import { chapterLocalProgress, easeInOut } from '../state/scroll'

const INDEX = 3

/**
 * Chapter IV — the castle by the starlit lake: rippling water with a
 * moonlight path, twinkling tower windows, aurora curtains and a lone moon.
 */
export default function CastleScene() {
  const quality = useFairytale((s) => s.quality)
  const low = quality === 'low'
  const mood = MOODS.castle

  // far hills silhouetted against the sky
  const hills = useMemo(
    () =>
      [
        { pos: [-46, 9, -96] as [number, number, number], r: 36, h: 20, c: '#0A0F1C' },
        { pos: [40, 12, -102] as [number, number, number], r: 44, h: 26, c: '#0B1120' },
        { pos: [-8, 7, -110] as [number, number, number], r: 52, h: 18, c: '#0A0E1A' },
      ].map((hill) => ({
        ...hill,
        mat: new THREE.MeshStandardMaterial({ color: hill.c, roughness: 1, flatShading: true }),
      })),
    [],
  )
  useEffect(() => () => hills.forEach((h) => h.mat.dispose()), [hills])

  useEffect(() => {
    snapCamera(new THREE.Vector3(0, 1.15, 15), new THREE.Vector3(9, 4.5, -42))
  }, [])

  useFrame((state) => {
    const t = easeInOut(chapterLocalProgress(INDEX))
    const time = state.clock.elapsedTime
    cameraRig.position.set(
      Math.sin(time * 0.13) * 0.5 + THREE.MathUtils.lerp(0, 2, t),
      THREE.MathUtils.lerp(1.15, 5.8, t) + Math.sin(time * 0.33) * 0.14,
      THREE.MathUtils.lerp(15, 10, t),
    )
    cameraRig.target.set(
      THREE.MathUtils.lerp(9, 6, t),
      THREE.MathUtils.lerp(4.5, 5.5, t),
      THREE.MathUtils.lerp(-42, -46, t),
    )
  })

  return (
    <>
      <color attach="background" args={[mood.skyBottom]} />
      <fogExp2 attach="fog" args={[mood.fog, mood.fogDensity]} />
      <SkyDome mood={mood} />
      <Stars count={low ? 900 : 1700} />
      <Moon position={[-30, 36, -75]} radius={2.6} />

      <ambientLight intensity={0.5} color="#2A3C66" />
      <directionalLight position={[-24, 30, -60]} intensity={0.9} color="#BFD4FF" />

      <Lake
        deep="#0A1626"
        shallow="#1C3A5E"
        skyColor={mood.skyHorizon}
        lightDir={[-30, 36, -75]}
        lightColor="#BFD4FF"
      />

      <Castle position={[11, 0, -48]} scale={1.35} />

      {hills.map((h, i) => (
        <mesh key={i} position={h.pos} material={h.mat}>
          <coneGeometry args={[h.r, h.h, 6]} />
        </mesh>
      ))}

      <Fireflies
        count={low ? 110 : 200}
        area={[28, 1.6, 26]}
        yBase={0.5}
        color="#9FD8FF"
        size={8}
        speed={0.5}
      />
    </>
  )
}
