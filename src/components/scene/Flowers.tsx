import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { flowersVertexShader, flowersFragmentShader } from '../../shaders/particles'
import { sharedTime } from '../../three/sharedTime'

const DEFAULT_PALETTE = ['#FF9BB3', '#FF7EB6', '#FFC4D6', '#F5A8C0', '#B9A0F0', '#FFF3E0']

interface FlowersProps {
  positions: [number, number, number][]
  palette?: string[]
  size?: number
}

/**
 * A field of glowing blossoms — each flower is a five-petal sprite drawn
 * entirely in the fragment shader, swaying gently in the vertex shader.
 */
export default function Flowers({ positions, palette = DEFAULT_PALETTE, size = 6 }: FlowersProps) {
  const { geometry, material } = useMemo(() => {
    const count = positions.length
    const pos = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    const scales = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    const c = new THREE.Color()
    positions.forEach((p, i) => {
      pos[i * 3] = p[0]
      pos[i * 3 + 1] = p[1]
      pos[i * 3 + 2] = p[2]
      seeds[i] = Math.random() * 100
      scales[i] = 0.7 + Math.random() * 0.7
      c.set(palette[Math.floor(Math.random() * palette.length)])
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.ShaderMaterial({
      vertexShader: flowersVertexShader,
      fragmentShader: flowersFragmentShader,
      uniforms: {
        uTime: sharedTime,
        uSize: { value: size },
        uPixelRatio: {
          value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
    })
    return { geometry, material }
  }, [positions, palette, size])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
