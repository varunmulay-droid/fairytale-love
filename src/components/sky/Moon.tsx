import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { glowVertexShader, glowFragmentShader } from '../../shaders/effects'

interface MoonProps {
  position?: [number, number, number]
  radius?: number
  color?: string
  glowColor?: string
  glowSize?: number
}

/** The pink fairytale moon with a soft billboard halo — bright enough to bloom. */
export default function Moon({
  position = [-30, 36, -75],
  radius = 2.4,
  color = '#F7E4EE',
  glowColor = '#F5B8CE',
  glowSize = 15,
}: MoonProps) {
  const glowRef = useRef<THREE.Mesh>(null)

  const glowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(glowColor) },
          uStrength: { value: 0.8 },
        },
        vertexShader: glowVertexShader,
        fragmentShader: glowFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [glowColor],
  )
  useEffect(() => () => glowMat.dispose(), [glowMat])

  useFrame((state) => {
    if (glowRef.current) glowRef.current.lookAt(state.camera.position)
  })

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[radius, 24, 18]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={glowRef}>
        <planeGeometry args={[glowSize, glowSize]} />
        <primitive object={glowMat} attach="material" />
      </mesh>
    </group>
  )
}
