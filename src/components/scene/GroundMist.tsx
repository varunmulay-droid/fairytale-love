import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { mistVertexShader, mistFragmentShader } from '../../shaders/effects'
import { sharedTime } from '../../three/sharedTime'

export interface MistLayer {
  y: number
  opacity: number
  size: number
}

interface GroundMistProps {
  layers?: MistLayer[]
  color?: string
  seed?: number
}

/** Slow, drifting fog sheets hugging the ground. */
export default function GroundMist({
  layers = [
    { y: 0.5, opacity: 0.42, size: 64 },
    { y: 1.1, opacity: 0.3, size: 74 },
    { y: 1.8, opacity: 0.2, size: 86 },
  ],
  color = '#8FA8BC',
  seed = 11,
}: GroundMistProps) {
  const materials = useMemo(
    () =>
      layers.map(
        (_, i) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uColor: { value: new THREE.Color(color) },
              uTime: sharedTime,
              uOpacity: { value: layers[i].opacity },
              uSeed: { value: (i + 1) * seed * 1.7 },
            },
            vertexShader: mistVertexShader,
            fragmentShader: mistFragmentShader,
            transparent: true,
            depthWrite: false,
          }),
      ),
    [layers, color, seed],
  )

  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials])

  return (
    <group>
      {layers.map((layer, i) => (
        <mesh key={i} position={[0, layer.y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials[i]}>
          <planeGeometry args={[layer.size, layer.size]} />
        </mesh>
      ))}
    </group>
  )
}
