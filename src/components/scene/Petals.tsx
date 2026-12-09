import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { petalsVertexShader, petalsFragmentShader } from '../../shaders/particles'
import { sharedTime } from '../../three/sharedTime'
import { mulberry32 } from '../../three/terrain'

const DEFAULT_PALETTE = ['#FFB7C5', '#FFD98C', '#FFF0E0', '#E8A0B0']

interface PetalsProps {
  count?: number
  /** half-extents of the area they fall within */
  area?: [number, number]
  palette?: string[]
  seed?: number
}

/** Slow-drifting blossom petals falling through golden light. */
export default function Petals({
  count = 220,
  area = [24, 20],
  palette = DEFAULT_PALETTE,
  seed = 31,
}: PetalsProps) {
  const { geometry, material } = useMemo(() => {
    const rand = mulberry32(seed)
    const pos = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    const scales = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() * 2 - 1) * area[0]
      pos[i * 3 + 1] = 0
      pos[i * 3 + 2] = (rand() * 2 - 1) * area[1]
      seeds[i] = rand() * 100
      scales[i] = 2.2 + rand() * 2.2
      c.set(palette[Math.floor(rand() * palette.length)])
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.ShaderMaterial({
      vertexShader: petalsVertexShader,
      fragmentShader: petalsFragmentShader,
      uniforms: {
        uTime: sharedTime,
        uPixelRatio: {
          value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
    })
    return { geometry, material }
  }, [count, area[0], area[1], palette, seed])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
