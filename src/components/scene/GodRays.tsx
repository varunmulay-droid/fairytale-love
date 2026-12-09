import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { godRayVertexShader, godRayFragmentShader } from '../../shaders/effects'
import { sharedTime } from '../../three/sharedTime'
import { mulberry32 } from '../../three/terrain'

interface GodRaysProps {
  count?: number
  color?: string
  /** where the light comes from (roughly) */
  origin?: [number, number, number]
  spread?: number
  length?: number
  width?: number
  intensity?: number
  lean?: number
  seed?: number
}

/**
 * Fake volumetric light — tall additive planes that flicker and lean
 * toward the light source. Reads beautifully against a dark forest.
 */
export default function GodRays({
  count = 7,
  color = '#FFD9A0',
  origin = [0, 15, -12],
  spread = 12,
  length = 18,
  width = 2.4,
  intensity = 0.4,
  lean = -0.3,
  seed = 5,
}: GodRaysProps) {
  const { shafts, materials } = useMemo(() => {
    const rand = mulberry32(seed)
    const shafts = Array.from({ length: count }, () => ({
      x: origin[0] + (rand() * 2 - 1) * spread,
      z: origin[2] + (rand() * 2 - 1) * spread * 0.6,
      y: origin[1] - length / 2 + 1.5,
      w: width * (0.6 + rand() * 0.9),
      rotY: (rand() - 0.5) * 0.9,
      rotZ: lean + (rand() - 0.5) * 0.22,
      intensity: intensity * (0.7 + rand() * 0.6),
      uSeed: rand() * 100,
    }))
    const materials = shafts.map(
      (s) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(color) },
            uTime: sharedTime,
            uIntensity: { value: s.intensity },
            uSeed: { value: s.uSeed },
          },
          vertexShader: godRayVertexShader,
          fragmentShader: godRayFragmentShader,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        }),
    )
    return { shafts, materials }
  }, [count, color, origin[0], origin[1], origin[2], spread, length, width, intensity, lean, seed])

  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials])

  return (
    <group>
      {shafts.map((s, i) => (
        <mesh
          key={i}
          position={[s.x, s.y, s.z]}
          rotation={[0, s.rotY, s.rotZ]}
          material={materials[i]}
        >
          <planeGeometry args={[s.w, length]} />
        </mesh>
      ))}
    </group>
  )
}
