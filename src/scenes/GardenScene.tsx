import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import SkyDome from '../components/sky/SkyDome'
import Flowers from '../components/scene/Flowers'
import Butterflies from '../components/scene/Butterflies'
import Petals from '../components/scene/Petals'
import GodRays from '../components/scene/GodRays'
import GroundMist from '../components/scene/GroundMist'
import TeddyBears from '../components/scene/TeddyBears'
import { createGround, fbm2, mulberry32 } from '../three/terrain'
import { MOODS } from '../config/palette'
import { useFairytale } from '../state/store'
import { cameraRig, snapCamera } from '../three/cameraRig'
import { chapterLocalProgress, easeInOut } from '../state/scroll'

const INDEX = 2

/**
 * Chapter III — the garden of memories: golden-hour light, a flower arch,
 * a sea of glowing blossoms, drifting petals and laughing butterflies.
 */
export default function GardenScene() {
  const quality = useFairytale((s) => s.quality)
  const low = quality === 'low'
  const mood = MOODS.garden

  const ground = useMemo(() => {
    const grass = new THREE.Color('#4E7C3F')
    const grassLight = new THREE.Color('#7CA35A')
    const warm = new THREE.Color('#A9B860')
    const tmp = new THREE.Color()
    return createGround({
      size: 130,
      segments: 64,
      amp: 0.9,
      seed: 12,
      colorAt: (x, z) => {
        const n = fbm2(x * 0.08, z * 0.08, 3)
        tmp.copy(grass).lerp(grassLight, n)
        // warm light pooling toward the centre of the garden
        const r2 = x * x + z * z
        tmp.lerp(warm, Math.exp(-r2 / 90) * 0.55)
        return tmp
      },
    })
  }, [])

  const groundMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    [],
  )

  const archMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3A5A3A', roughness: 1 }),
    [],
  )

  useEffect(
    () => () => {
      ground.geometry.dispose()
      groundMat.dispose()
      archMat.dispose()
    },
    [ground, groundMat, archMat],
  )

  const flowerPositions = useMemo(() => {
    const rand = mulberry32(23)
    const pts: [number, number, number][] = []
    const groundCount = low ? 320 : 680
    for (let i = 0; i < groundCount; i++) {
      const a = rand() * Math.PI * 2
      const r = 2.5 + Math.sqrt(rand()) * 22
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      if (Math.abs(x) < 1.7 && z > -7 && z < 10) continue // keep the walking line clear
      pts.push([x, ground.heightAt(x, z) + 0.22, z])
    }
    // blossoms clustered along the arch
    const archCount = low ? 90 : 170
    for (let i = 0; i < archCount; i++) {
      const a = rand() * Math.PI
      const r = 3.45 + (rand() - 0.5) * 0.5
      pts.push([
        Math.cos(a) * r,
        0.2 + Math.sin(a) * r * 1.12 + (rand() - 0.5) * 0.25,
        -5 + (rand() - 0.5) * 0.5,
      ])
    }
    return pts
  }, [low, ground])

  useEffect(() => {
    snapCamera(new THREE.Vector3(0, 1.9, 12.5), new THREE.Vector3(0, 2.1, -4))
  }, [])

  useFrame((state) => {
    const t = easeInOut(chapterLocalProgress(INDEX))
    const time = state.clock.elapsedTime
    cameraRig.position.set(
      Math.sin(time * 0.17) * 0.35,
      THREE.MathUtils.lerp(1.9, 2.7, t) + Math.sin(time * 0.4) * 0.12,
      THREE.MathUtils.lerp(12.5, -7.0, t),
    )
    cameraRig.target.set(
      Math.sin(time * 0.12) * 0.4,
      THREE.MathUtils.lerp(2.1, 2.5, t),
      THREE.MathUtils.lerp(-4, -16, t),
    )
  })

  return (
    <>
      <color attach="background" args={[mood.skyBottom]} />
      <fogExp2 attach="fog" args={[mood.fog, mood.fogDensity]} />
      <SkyDome mood={mood} />

      <hemisphereLight args={['#C0AEE0', '#3A4A2E', 0.7]} />
      <directionalLight position={[30, 22, 18]} intensity={1.8} color="#FFDCE8" />
      <ambientLight intensity={0.25} color="#9A93C0" />

      <mesh geometry={ground.geometry} material={groundMat} />

      {/* the flower arch */}
      <mesh position={[0, 0.2, -5]} scale={[1, 1.12, 1]} material={archMat}>
        <torusGeometry args={[3.4, 0.3, 10, 48, Math.PI]} />
      </mesh>

      {/* the teddy bears on their rose picnic blanket */}
      <TeddyBears position={[2.7, 1.4]} heightAt={ground.heightAt} rotationY={-0.55} />

      <Flowers positions={flowerPositions} size={6.5} />
      <Butterflies count={low ? 3 : 4} center={[0, 2.2, -3]} radius={[7, 6]} height={1.4} />
      <Petals count={low ? 90 : 150} area={[22, 18]} />
      <GodRays count={low ? 4 : 6} origin={[9, 15, 7]} spread={12} length={16} intensity={0.5} lean={0.3} color="#FFC9DD" />
      <GroundMist
        color="#E8D4DC"
        layers={[
          { y: 0.4, opacity: 0.22, size: 60 },
          { y: 1.0, opacity: 0.14, size: 72 },
        ]}
      />
    </>
  )
}
