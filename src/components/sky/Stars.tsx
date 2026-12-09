import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import {
  starsVertexShader,
  starsFragmentShader,
} from '../../shaders/particles'
import { sharedTime } from '../../three/sharedTime'

/** A dome of twinkling stars, scattered on the upper hemisphere. */
export default function Stars({ count = 1600, radius = 300 }: { count?: number; radius?: number }) {
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    const sizes = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const u = Math.random() * Math.PI * 2
      const v = Math.acos(THREE.MathUtils.lerp(-0.08, 1, Math.random()))
      const r = radius * (0.85 + Math.random() * 0.15)
      positions[i * 3] = Math.sin(v) * Math.cos(u) * r
      positions[i * 3 + 1] = Math.cos(v) * r
      positions[i * 3 + 2] = Math.sin(v) * Math.sin(u) * r
      seeds[i] = Math.random() * 100
      sizes[i] = 0.7 + Math.pow(Math.random(), 2.4) * 2.6
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

    const material = new THREE.ShaderMaterial({
      vertexShader: starsVertexShader,
      fragmentShader: starsFragmentShader,
      uniforms: {
        uTime: sharedTime,
        uPixelRatio: {
          value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry, material }
  }, [count, radius])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={-9} />
}
