import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import {
  butterflyWingVertexShader,
  butterflyWingFragmentShader,
} from '../../shaders/effects'
import { mulberry32 } from '../../three/terrain'

const DEFAULT_COLORS: [string, string][] = [
  ['#FF7E9D', '#FFC9D8'], // fairytale rose
  ['#FF9E4F', '#FFD9A0'], // monarch amber
  ['#B9A0F0', '#E8DBFF'], // violet mist
]

interface ButterfliesProps {
  count?: number
  colors?: [string, string][]
  center?: [number, number, number]
  radius?: [number, number]
  height?: number
  seed?: number
}

/**
 * Butterflies wander on looping parametric paths and orient themselves
 * along their direction of travel; wings are shader-drawn and flap on hinges.
 */
export default function Butterflies({
  count = 4,
  colors = DEFAULT_COLORS,
  center = [0, 2, -3],
  radius = [7, 6],
  height = 1.2,
  seed = 7,
}: ButterfliesProps) {
  const groupRef = useRef<THREE.Group>(null)

  const materials = useMemo(
    () =>
      colors.map(
        ([a, b]) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uColorA: { value: new THREE.Color(a) },
              uColorB: { value: new THREE.Color(b) },
            },
            vertexShader: butterflyWingVertexShader,
            fragmentShader: butterflyWingFragmentShader,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
      ),
    [colors],
  )
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials])

  const wanderers = useMemo(() => {
    const rand = mulberry32(seed)
    return Array.from({ length: count }, (_, i) => ({
      phase: (i / count) * Math.PI * 2 + rand() * 0.8,
      speed: 0.22 + rand() * 0.16,
      flap: 7 + rand() * 4,
      wobble: rand() * 6.28,
      mat: i % materials.length,
    }))
  }, [count, seed, materials.length])

  useFrame((state) => {
    const g = groupRef.current
    if (!g) return
    const t = state.clock.elapsedTime

    g.children.forEach((child, i) => {
      const b = wanderers[i]
      if (!b) return
      const butterfly = child as THREE.Group

      const a = t * b.speed + b.phase
      const x =
        Math.cos(a) * radius[0] + Math.sin(a * 2.0 + b.wobble) * 1.6
      const z =
        Math.sin(a * 0.8) * radius[1] + Math.cos(a * 1.7 + b.wobble) * 1.2
      const y = height + Math.sin(a * 2.3) * 0.5 + Math.sin(t * 1.1 + b.phase) * 0.2

      butterfly.position.set(center[0] + x, center[1] + y, center[2] + z)

      // face the direction of travel
      const a2 = a + 0.06
      const x2 = Math.cos(a2) * radius[0] + Math.sin(a2 * 2.0 + b.wobble) * 1.6
      const z2 = Math.sin(a2 * 0.8) * radius[1] + Math.cos(a2 * 1.7 + b.wobble) * 1.2
      butterfly.lookAt(center[0] + x2, butterfly.position.y, center[2] + z2)

      // flap the wings (children: 0 = left, 1 = right)
      const flap = 0.3 + (Math.sin(t * b.flap + b.phase) * 0.5 + 0.5) * 1.1
      const left = butterfly.children[0] as THREE.Group | undefined
      const right = butterfly.children[1] as THREE.Group | undefined
      if (left) left.rotation.z = -flap
      if (right) right.rotation.z = flap
    })
  })

  return (
    <group ref={groupRef}>
      {wanderers.map((b, i) => (
        <group key={i}>
          <group>
            <mesh position={[-0.3, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials[b.mat]}>
              <planeGeometry args={[0.6, 0.44]} />
            </mesh>
          </group>
          <group>
            <mesh position={[0.3, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials[b.mat]}>
              <planeGeometry args={[0.6, 0.44]} />
            </mesh>
          </group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.025, 0.34, 3, 6]} />
            <meshStandardMaterial color="#1A1410" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
