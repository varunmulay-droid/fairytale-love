import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { waterVertexShader, waterFragmentShader } from '../../shaders/water'
import { sharedTime } from '../../three/sharedTime'

interface LakeProps {
  size?: number
  deep?: string
  shallow?: string
  skyColor?: string
  /** where the moon sits — the glitter path points here */
  lightDir?: [number, number, number]
  lightColor?: string
}

/** The starlit lake: analytic waves, fresnel sky and a moonlight glitter path. */
export default function Lake({
  size = 420,
  deep = '#0A1626',
  shallow = '#1C3A5E',
  skyColor = '#3E2F55',
  lightDir = [-30, 36, -75],
  lightColor = '#BFD4FF',
}: LakeProps) {
  const { geometry, material } = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(size, size, 110, 110)
    geometry.rotateX(-Math.PI / 2)
    const material = new THREE.ShaderMaterial({
      vertexShader: waterVertexShader,
      fragmentShader: waterFragmentShader,
      uniforms: {
        uTime: sharedTime,
        uDeep: { value: new THREE.Color(deep) },
        uShallow: { value: new THREE.Color(shallow) },
        uSkyColor: { value: new THREE.Color(skyColor) },
        uLightDir: { value: new THREE.Vector3(...lightDir).normalize() },
        uLightColor: { value: new THREE.Color(lightColor) },
        // with fog: true, the renderer writes the scene fog into these
        // every frame — but they must exist on the material first
        fogColor: { value: new THREE.Color('#101A2E') },
        fogDensity: { value: 0.019 },
      },
      fog: true, // receive the scene's exponential fog
    })
    return { geometry, material }
  }, [size, deep, shallow, skyColor, lightColor, lightDir[0], lightDir[1], lightDir[2]])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  return <mesh geometry={geometry} material={material} frustumCulled={false} />
}
