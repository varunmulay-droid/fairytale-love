import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { sharedTime } from '../../three/sharedTime'

interface CastleProps {
  position?: [number, number, number]
  scale?: number
  stone?: string
  roof?: string
  windowColor?: string
}

const TOWERS: { x: number; z: number; r: number }[] = [
  { x: -5.2, z: 4.4, r: 1.15 },
  { x: 5.2, z: 4.4, r: 1.15 },
  { x: -5.2, z: -6.4, r: 1.25 },
  { x: 5.2, z: -6.4, r: 1.25 },
  { x: 0, z: -10.4, r: 1.0 },
]

const KEEP_WINDOWS: [number, number, number][] = [
  [-1.4, 10.0, 0.56],
  [0, 10.6, 0.56],
  [1.4, 10.0, 0.56],
  [-1.4, 12.0, 0.56],
  [1.4, 12.0, 0.56],
]

/**
 * The castle of patient stone. Tower windows are painted procedurally into
 * the tower material — a little emissive grid with per-window flicker.
 */
export default function Castle({
  position = [11, 0, -48],
  scale = 1.35,
  stone = '#4A4660',
  roof = '#2E2A4A',
  windowColor = '#FFC97A',
}: CastleProps) {
  const materials = useMemo(() => {
    const towerMat = new THREE.MeshStandardMaterial({ color: stone, roughness: 0.92 })
    towerMat.customProgramCacheKey = () => 'castle-towers'
    towerMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = sharedTime
      shader.uniforms.uWindowColor = { value: new THREE.Color(windowColor) }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocalPos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocalPos = position;')
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          uniform vec3 uWindowColor;
          varying vec3 vLocalPos;
          float winHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          {
            float ang = atan(vLocalPos.x, vLocalPos.z);
            vec2 grid = vec2(ang * 2.2, vLocalPos.y * 0.85);
            vec2 id = floor(grid);
            vec2 f = fract(grid) - 0.5;
            float win = smoothstep(0.30, 0.24, abs(f.x)) * smoothstep(0.36, 0.30, abs(f.y));
            float lit = step(winHash(id + 3.1), 0.42);
            float flicker = 0.75 + 0.25 * sin(uTime * 2.6 + winHash(id) * 40.0);
            totalEmissiveRadiance += uWindowColor * win * lit * flicker * 1.7;
          }`,
        )
    }

    return {
      towerMat,
      stoneMat: new THREE.MeshStandardMaterial({ color: stone, roughness: 0.95 }),
      roofMat: new THREE.MeshStandardMaterial({
        color: roof,
        roughness: 0.7,
        emissive: new THREE.Color('#141028'),
      }),
      windowMat: new THREE.MeshBasicMaterial({ color: windowColor }),
      hillMat: new THREE.MeshStandardMaterial({ color: '#101722', roughness: 1, flatShading: true }),
    }
  }, [stone, roof, windowColor])

  useEffect(
    () => () => Object.values(materials).forEach((m) => m.dispose()),
    [materials],
  )

  return (
    <group position={position} scale={scale}>
      {/* the hill it stands on */}
      <mesh position={[0, 3, 0]} material={materials.hillMat}>
        <cylinderGeometry args={[16, 23, 7, 9]} />
      </mesh>

      {/* central keep */}
      <mesh position={[0, 10.5, -2]} material={materials.stoneMat}>
        <boxGeometry args={[5, 8, 5]} />
      </mesh>
      <mesh position={[0, 16.3, -2]} rotation={[0, Math.PI / 4, 0]} material={materials.roofMat}>
        <coneGeometry args={[4.1, 3.4, 4]} />
      </mesh>
      {KEEP_WINDOWS.map((w, i) => (
        <mesh key={i} position={w} material={materials.windowMat}>
          <planeGeometry args={[0.34, 0.6]} />
        </mesh>
      ))}

      {/* towers with procedural window glow */}
      {TOWERS.map((t, i) => (
        <group key={i} position={[t.x, 11.2, t.z]}>
          <mesh material={materials.towerMat}>
            <cylinderGeometry args={[t.r, t.r * 1.12, 9.5, 10]} />
          </mesh>
          <mesh position={[0, 6.2, 0]} material={materials.roofMat}>
            <coneGeometry args={[t.r * 1.38, 3.2, 10]} />
          </mesh>
        </group>
      ))}

      {/* gate wall facing the lake, with warm light behind the arch */}
      <mesh position={[0, 9.1, 6.2]} material={materials.stoneMat}>
        <boxGeometry args={[11, 5.2, 1.2]} />
      </mesh>
      <mesh position={[0, 7.9, 6.85]} material={materials.windowMat}>
        <planeGeometry args={[1.7, 2.9]} />
      </mesh>
    </group>
  )
}
