import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBox, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { makeHeartGeometry } from '../finale/GoldenHeart'
import { glowVertexShader } from '../../shaders/effects'

const TEDDY_A = 'models/teddy_bear.glb'
const TEDDY_B = 'models/teddybear_toy.glb'

// both bears load in the background from the very first frame,
// so the garden is ready before the veil lifts on chapter three
useGLTF.preload(TEDDY_A)
useGLTF.preload(TEDDY_B)

interface TeddyProps {
  url: string
  /** target height in world units; models arrive at arbitrary scale */
  height: number
  position: [number, number, number]
  rotationY: number
  phase: number
}

/**
 * One teddy, auto-normalised from its bounding box (fit to height,
 * grounded, centred) and breathing very gently — waiting, forever patient.
 */
function Teddy({ url, height, position, rotationY, phase }: TeddyProps) {
  const model = useMemo(() => {
    const root = (useGLTF(url).scene as THREE.Group).clone(true)
    const fit = new THREE.Box3().setFromObject(root)
    const scale = height / Math.max(fit.getSize(new THREE.Vector3()).y, 1e-6)
    root.scale.setScalar(scale)
    const box = new THREE.Box3().setFromObject(root)
    const center = box.getCenter(new THREE.Vector3())
    root.position.x -= center.x
    root.position.y -= box.min.y
    root.position.z -= center.z
    return root
  }, [url, height])

  const group = useRef<THREE.Group>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      const breath = 1 + 0.014 * Math.sin(t * 2.1 + phase)
      group.current.scale.setScalar(breath)
      group.current.rotation.z = Math.sin(t * 0.9 + phase) * 0.022
    }
  })

  return (
    <group ref={group} position={position} rotation={[0, rotationY, 0]}>
      <primitive object={model} />
    </group>
  )
}

/** A soft radial contact shadow — the only shadow these bears will ever need. */
function BlobShadow({
  size,
  position,
  opacity = 0.42,
}: {
  size: number
  position: [number, number, number]
  opacity?: number
}) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: opacity } },
        vertexShader: glowVertexShader,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float a = pow(max(1.0 - d, 0.0), 1.8) * uOpacity;
            gl_FragColor = vec4(0.09, 0.05, 0.12, a);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    [opacity],
  )
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} material={material}>
      <planeGeometry args={[size, size]} />
    </mesh>
  )
}

interface TeddyBearsProps {
  /** world x/z of the picnic spot */
  position: [number, number]
  heightAt: (x: number, z: number) => number
  rotationY?: number
}

/**
 * The teddy bears — two of them, side by side on a rose picnic blanket,
 * a small pink heart floating between their ears. They appear in the
 * Garden of Memories, exactly where a moment worth keeping would sit.
 */
export default function TeddyBears({
  position,
  heightAt,
  rotationY = -0.5,
}: TeddyBearsProps) {
  const heartGeo = useMemo(() => makeHeartGeometry(), [])
  const heartRef = useRef<THREE.Group>(null)

  const y = heightAt(position[0], position[1])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (heartRef.current) {
      heartRef.current.position.y = 1.02 + Math.sin(t * 1.6) * 0.06
      heartRef.current.rotation.y = t * 0.8
      heartRef.current.scale.setScalar(0.16 * (1 + 0.08 * Math.sin(t * 2.4)))
    }
  })

  return (
    <group position={[position[0], y, position[1]]} rotation={[0, rotationY, 0]}>
      {/* the picnic blanket */}
      <RoundedBox
        args={[2.35, 0.06, 1.7]}
        radius={0.03}
        smoothness={3}
        position={[0, 0.035, 0]}
      >
        <meshStandardMaterial color="#D88AA8" roughness={1} />
      </RoundedBox>
      <BlobShadow size={3.6} position={[0, 0.005, 0]} opacity={0.34} />

      {/* the bears, facing each other */}
      <Teddy
        url={TEDDY_A}
        height={0.95}
        position={[-0.48, 0.06, 0.12]}
        rotationY={0.42}
        phase={0}
      />
      <Teddy
        url={TEDDY_B}
        height={1.08}
        position={[0.5, 0.06, -0.08]}
        rotationY={-0.38}
        phase={2.1}
      />

      {/* a small heart keeps them company */}
      <group ref={heartRef} position={[0, 1.0, 0.05]}>
        <mesh geometry={heartGeo}>
          <meshBasicMaterial
            color="#FF7E9D"
            transparent
            opacity={0.9}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
}
