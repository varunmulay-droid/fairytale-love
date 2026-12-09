import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import {
  firefliesVertexShader,
  firefliesFragmentShader,
} from '../../shaders/particles'
import { sharedTime } from '../../three/sharedTime'

interface FirefliesProps {
  count?: number
  color?: string
  size?: number
  /** half-extents of the volume they wander in */
  area?: [number, number, number]
  yBase?: number
  speed?: number
}

/** GPU-driven fireflies — positions, wander and twinkle all live in the shader. */
export default function Fireflies({
  count = 320,
  color = '#FFD98C',
  size = 10,
  area = [24, 3, 24],
  yBase = 0.4,
  speed = 1,
}: FirefliesProps) {
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    const scales = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() * 2 - 1) * area[0]
      positions[i * 3 + 1] = yBase + Math.random() * area[1]
      positions[i * 3 + 2] = (Math.random() * 2 - 1) * area[2]
      seeds[i] = Math.random() * 1000
      scales[i] = 0.6 + Math.random() * 0.8
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))

    const material = new THREE.ShaderMaterial({
      vertexShader: firefliesVertexShader,
      fragmentShader: firefliesFragmentShader,
      uniforms: {
        uTime: sharedTime,
        uSize: { value: size },
        uSpeed: { value: speed },
        uColor: { value: new THREE.Color(color) },
        uPixelRatio: {
          value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry, material }
  }, [count, color, size, speed, area[0], area[1], area[2], yBase])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
