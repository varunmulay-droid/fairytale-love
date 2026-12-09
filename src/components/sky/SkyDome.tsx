import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { skyVertexShader, skyFragmentShader } from '../../shaders/sky'
import { sharedTime } from '../../three/sharedTime'
import type { Mood } from '../../config/palette'

/** The gradient sky, sun/moon and aurora — one BackSide sphere per mood. */
export default function SkyDome({ mood }: { mood: Mood }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uZenith: { value: new THREE.Color(mood.skyTop) },
          uHorizon: { value: new THREE.Color(mood.skyHorizon) },
          uBottom: { value: new THREE.Color(mood.skyBottom) },
          uSunColor: { value: new THREE.Color(mood.sunColor) },
          uSunDir: { value: new THREE.Vector3(...mood.sunDir).normalize() },
          uSunDisc: { value: mood.sunDisc },
          uSunGlow: { value: mood.sunGlow },
          uAurora: { value: mood.aurora },
          uTime: sharedTime,
        },
        vertexShader: skyVertexShader,
        fragmentShader: skyFragmentShader,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [mood],
  )
  useEffect(() => () => material.dispose(), [material])

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[420, 32, 20]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
