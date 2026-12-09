import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { useFrame } from '@react-three/fiber'
import {
  heartParticlesVertexShader,
  heartParticlesFragmentShader,
} from '../../shaders/particles'
import { sharedTime } from '../../three/sharedTime'
import { useFairytale } from '../../state/store'
import { mulberry32 } from '../../three/terrain'

/** The three.js bezier heart, centred, cusp-down, scaled to roughly 4 units. */
export function makeHeartGeometry(): THREE.ShapeGeometry {
  const s = new THREE.Shape()
  s.moveTo(2.5, 2.5)
  s.bezierCurveTo(2.5, 2.5, 2.0, 0, 0, 0)
  s.bezierCurveTo(-3, 0, -3, 3.5, -3, 3.5)
  s.bezierCurveTo(-3, 5.5, -1.5, 7.7, 2.5, 9.5)
  s.bezierCurveTo(6.5, 7.7, 8, 5.5, 8, 3.5)
  s.bezierCurveTo(8, 3.5, 8, 0, 5, 0)
  s.bezierCurveTo(3.5, 0, 2.5, 2.5, 2.5, 2.5)
  const geometry = new THREE.ShapeGeometry(s, 12)
  geometry.center()
  geometry.rotateZ(Math.PI)
  geometry.scale(0.42, 0.42, 0.42)
  return geometry
}

/** Classic 2D heart curve, used to place the particle shell. */
const heartCurve = (t: number) => ({
  x: 16 * Math.pow(Math.sin(t), 3),
  y: 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t),
})

interface GoldenHeartProps {
  position?: [number, number, number]
  count?: number
}

/**
 * The finale: a beating golden heart floating in the stars, wrapped in a
 * slow galaxy of drifting particles. When she says yes, the particles
 * burst outward and then gather into a great heart around it.
 */
export default function GoldenHeart({
  position = [0, 3.4, 0],
  count = 1500,
}: GoldenHeartProps) {
  const accepted = useFairytale((s) => s.finaleAccepted)
  const heartRef = useRef<THREE.Group>(null)

  const { geometry, material, uniforms } = useMemo(() => {
    const rand = mulberry32(4242)
    const positions = new Float32Array(count * 3)
    const hearts = new Float32Array(count * 3)
    const scatters = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      // the heart shell (mostly on the curve, some fill)
      const t = rand() * Math.PI * 2
      const fill = rand() < 0.3 ? rand() * 0.7 : 1 - rand() * 0.06
      const c = heartCurve(t)
      hearts[i * 3] = c.x * 0.21 * fill
      hearts[i * 3 + 1] = (c.y + 5.5) * 0.21 * fill
      hearts[i * 3 + 2] = (rand() - 0.5) * 0.5 * fill

      // the galaxy it drifts in before gathering
      const u = rand() * Math.PI * 2
      const v = Math.acos(rand() * 2 - 1)
      const r = 10 + rand() * 16
      scatters[i * 3] = Math.sin(v) * Math.cos(u) * r
      scatters[i * 3 + 1] = Math.cos(v) * r * 0.55 + 2
      scatters[i * 3 + 2] = Math.sin(v) * Math.sin(u) * r

      positions[i * 3] = scatters[i * 3]
      positions[i * 3 + 1] = scatters[i * 3 + 1]
      positions[i * 3 + 2] = scatters[i * 3 + 2]
      seeds[i] = rand() * 100
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aHeart', new THREE.BufferAttribute(hearts, 3))
    geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatters, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))

    const uniforms = {
      uTime: sharedTime,
      uForm: { value: 0 },
      uBurst: { value: 0 },
      uBeat: { value: 0.55 },
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
      },
    }
    const material = new THREE.ShaderMaterial({
      vertexShader: heartParticlesVertexShader,
      fragmentShader: heartParticlesFragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry, material, uniforms }
  }, [count])

  const { heartGeo, frontMat, backMat } = useMemo(
    () => ({
      heartGeo: makeHeartGeometry(),
      frontMat: new THREE.MeshBasicMaterial({
        color: '#FF7E9D',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      backMat: new THREE.MeshBasicMaterial({
        color: '#FFD98C',
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
      heartGeo.dispose()
      frontMat.dispose()
      backMat.dispose()
    },
    [geometry, material, heartGeo, frontMat, backMat],
  )

  // "Yes — forever": burst, then gather into the heart
  useEffect(() => {
    if (!accepted) return
    gsap.to(uniforms.uBurst, { value: 1, duration: 0.55, ease: 'power2.out' })
    gsap.to(uniforms.uBurst, { value: 0, duration: 2.0, delay: 0.55, ease: 'power2.inOut' })
    gsap.to(uniforms.uForm, { value: 1, duration: 2.8, delay: 0.45, ease: 'power3.inOut' })
    gsap.to(uniforms.uBeat, { value: 1.8, duration: 1.6, delay: 0.6 })
  }, [accepted, uniforms])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (heartRef.current) {
      const beat = 1 + 0.045 * Math.sin(t * 2.4) + 0.02 * Math.sin(t * 2.4 + 0.5)
      heartRef.current.scale.setScalar(beat)
      heartRef.current.rotation.y = Math.sin(t * 0.35) * 0.35
      heartRef.current.position.y = Math.sin(t * 0.8) * 0.15
    }
  })

  return (
    <group position={position}>
      <group ref={heartRef}>
        <mesh geometry={heartGeo} material={backMat} scale={1.18} />
        <mesh geometry={heartGeo} material={frontMat} />
      </group>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
