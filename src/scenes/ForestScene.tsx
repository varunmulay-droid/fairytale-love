import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import SkyDome from '../components/sky/SkyDome'
import Stars from '../components/sky/Stars'
import Fireflies from '../components/scene/Fireflies'
import GodRays from '../components/scene/GodRays'
import GroundMist from '../components/scene/GroundMist'
import Trees, { HeroTree, plantForest } from '../components/scene/Trees'
import Butterflies from '../components/scene/Butterflies'
import { createGround, fbm2 } from '../three/terrain'
import { MOODS } from '../config/palette'
import { useFairytale } from '../state/store'
import { cameraRig, snapCamera } from '../three/cameraRig'
import { chapterLocalProgress, easeInOut } from '../state/scroll'

const INDEX = 0

/** The winding path through the trees. */
const pathX = (z: number) => Math.sin(z * 0.08) * 3.5

const smoothstep01 = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Chapter I — the enchanted forest at dawn: mossy hills, a winding path,
 * wind-swaying trees, god rays, drifting mist and rising fireflies.
 */
export default function ForestScene() {
  const quality = useFairytale((s) => s.quality)
  const low = quality === 'low'
  const mood = MOODS.forest

  const ground = useMemo(() => {
    const moss = new THREE.Color('#1E3329')
    const mossLight = new THREE.Color('#2E4A38')
    const dirt = new THREE.Color('#574433')
    const tmp = new THREE.Color()
    return createGround({
      size: 150,
      segments: 72,
      amp: 1.1,
      seed: 3,
      mask: (x, z) => 1 - (1 - smoothstep01(Math.abs(x - pathX(z)), 1.8, 3.6)) * 0.85,
      colorAt: (x, z, h) => {
        const n = fbm2(x * 0.09, z * 0.09, 3)
        tmp.copy(moss).lerp(mossLight, n)
        const pathFactor = 1 - smoothstep01(Math.abs(x - pathX(z)), 1.6, 3.2)
        tmp.lerp(dirt, pathFactor * 0.85)
        tmp.multiplyScalar(1 - THREE.MathUtils.clamp(h * 0.22, 0, 0.25))
        return tmp
      },
    })
  }, [])

  const groundMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    [],
  )

  useEffect(
    () => () => {
      ground.geometry.dispose()
      groundMat.dispose()
    },
    [ground, groundMat],
  )

  const placement = useMemo(
    () =>
      plantForest({
        count: low ? 34 : 58,
        seed: 9,
        innerR: 10,
        outerR: 44,
        keepClear: (x, z) =>
          Math.abs(x - pathX(z)) < 5.5 || // the path
          x * x + (z + 16) * (z + 16) < 49, // the clearing around the hero tree
      }),
    [low],
  )

  useEffect(() => {
    snapCamera(new THREE.Vector3(0, 5.6, 24), new THREE.Vector3(0, 2.6, -8))
  }, [])

  useFrame((state) => {
    const t = easeInOut(chapterLocalProgress(INDEX))
    const time = state.clock.elapsedTime
    cameraRig.position.set(
      Math.sin(time * 0.16) * 0.4,
      THREE.MathUtils.lerp(5.6, 2.7, t) + Math.sin(time * 0.4) * 0.16,
      THREE.MathUtils.lerp(24, 9.5, t),
    )
    cameraRig.target.set(
      Math.sin(time * 0.11) * 0.5,
      THREE.MathUtils.lerp(2.6, 3.0, t),
      THREE.MathUtils.lerp(-8, -12, t),
    )
  })

  return (
    <>
      <color attach="background" args={[mood.skyBottom]} />
      <fogExp2 attach="fog" args={[mood.fog, mood.fogDensity]} />
      <SkyDome mood={mood} />
      <Stars count={low ? 160 : 260} />

      <hemisphereLight args={['#6B6BA0', '#1B2B1F', 0.55]} />
      <directionalLight position={[-20, 24, -30]} intensity={1.5} color="#FFC9C0" />
      <ambientLight intensity={0.22} color="#3A3A6B" />

      <mesh geometry={ground.geometry} material={groundMat} />
      <Trees placement={placement} heightAt={ground.heightAt} />
      <HeroTree position={[0, 0, -16]} heightAt={ground.heightAt} />

      <GodRays
        count={low ? 4 : 6}
        origin={[-9, 14, -14]}
        spread={13}
        length={17}
        intensity={0.4}
        lean={-0.34}
        color="#FFCFC2"
      />
      <Fireflies count={low ? 180 : 360} area={[24, 3.4, 22]} yBase={0.35} color="#FFD9C4" size={11} />
      <GroundMist color="#B09CB8" />
      <Butterflies
        count={2}
        colors={[['#3EDDC4', '#BFF3E8']]}
        center={[3, 2.4, -6]}
        radius={[6, 5]}
        height={1}
      />
    </>
  )
}
