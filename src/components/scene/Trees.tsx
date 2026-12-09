import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { makeWindMaterial } from '../../three/windMaterial'
import { mulberry32 } from '../../three/terrain'

export interface TreePlacement {
  x: number
  z: number
  scale: number
  rotY: number
  tint: number
}

/** Scatters deterministic tree placements in a ring around the clearing. */
export function plantForest({
  count,
  seed = 1,
  innerR = 9,
  outerR = 42,
  keepClear,
}: {
  count: number
  seed?: number
  innerR?: number
  outerR?: number
  keepClear?: (x: number, z: number) => boolean
}): TreePlacement[] {
  const rand = mulberry32(seed)
  const out: TreePlacement[] = []
  let guard = 0
  while (out.length < count && guard++ < count * 50) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(innerR * innerR + rand() * (outerR * outerR - innerR * innerR))
    const x = Math.cos(a) * r
    const z = Math.sin(a) * r
    if (keepClear && keepClear(x, z)) continue
    out.push({ x, z, scale: 0.7 + rand() * 0.9, rotY: rand() * Math.PI * 2, tint: rand() })
  }
  return out
}

interface TreesProps {
  placement: TreePlacement[]
  heightAt: (x: number, z: number) => number
  trunkColor?: string
  canopyA?: string
  canopyB?: string
  windStrength?: number
}

/** Instanced trunks and wind-swaying canopies. */
export default function Trees({
  placement,
  heightAt,
  trunkColor = '#2A2118',
  canopyA = '#1E3B2C',
  canopyB = '#37603E',
  windStrength = 0.07,
}: TreesProps) {
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const canopyRef = useRef<THREE.InstancedMesh>(null)
  const count = placement.length

  const { trunkGeo, canopyGeo, trunkMat, canopyMat } = useMemo(() => {
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.3, 3.4, 6)
    trunkGeo.translate(0, 1.7, 0)
    const canopyGeo = new THREE.IcosahedronGeometry(1.55, 1)
    const trunkMat = makeWindMaterial({ color: trunkColor, roughness: 0.95, windStrength: 0.02 })
    const canopyMat = makeWindMaterial({ color: '#ffffff', roughness: 0.85, windStrength })
    return { trunkGeo, canopyGeo, trunkMat, canopyMat }
  }, [trunkColor, windStrength])

  useEffect(
    () => () => {
      trunkGeo.dispose()
      canopyGeo.dispose()
      trunkMat.dispose()
      canopyMat.dispose()
    },
    [trunkGeo, canopyGeo, trunkMat, canopyMat],
  )

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    const a = new THREE.Color(canopyA)
    const b = new THREE.Color(canopyB)

    placement.forEach((p, i) => {
      const y = heightAt(p.x, p.z)
      dummy.position.set(p.x, y, p.z)
      dummy.rotation.set(0, p.rotY, 0)
      dummy.scale.setScalar(p.scale)
      dummy.updateMatrix()
      trunkRef.current?.setMatrixAt(i, dummy.matrix)

      dummy.position.set(
        p.x + (p.tint - 0.5) * 0.7,
        y + (3.15 + p.scale * 0.55) * p.scale,
        p.z + (p.tint - 0.5) * 1.1,
      )
      dummy.scale.setScalar(p.scale * (0.85 + p.tint * 0.55))
      dummy.updateMatrix()
      canopyRef.current?.setMatrixAt(i, dummy.matrix)
      color.copy(a).lerp(b, p.tint)
      canopyRef.current?.setColorAt(i, color)
    })

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true
    if (canopyRef.current) {
      canopyRef.current.instanceMatrix.needsUpdate = true
      if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true
    }
  }, [placement, heightAt, canopyA, canopyB])

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[trunkGeo, trunkMat, count]} frustumCulled={false} />
      <instancedMesh ref={canopyRef} args={[canopyGeo, canopyMat, count]} frustumCulled={false} />
    </group>
  )
}

/** The grand old tree at the heart of the clearing. */
export function HeroTree({
  position = [0, 0, 0],
  heightAt,
  canopyA = '#1E3B2C',
  canopyB = '#37603E',
}: {
  position?: [number, number, number]
  heightAt: (x: number, z: number) => number
  canopyA?: string
  canopyB?: string
}) {
  const canopyRef = useRef<THREE.InstancedMesh>(null)

  const { trunkMat, canopyMat, canopyGeo } = useMemo(() => {
    const trunkMat = makeWindMaterial({ color: '#241C12', roughness: 0.95, windStrength: 0.025 })
    const canopyMat = makeWindMaterial({ color: '#ffffff', roughness: 0.85, windStrength: 0.05 })
    const canopyGeo = new THREE.IcosahedronGeometry(1, 1)
    return { trunkMat, canopyMat, canopyGeo }
  }, [])

  const blobs = useMemo(() => {
    const rand = mulberry32(77)
    return Array.from({ length: 5 }, () => ({
      x: (rand() - 0.5) * 3.6,
      y: 6.2 + rand() * 1.9,
      z: (rand() - 0.5) * 3.6,
      s: 1.9 + rand() * 1.2,
      tint: rand(),
    }))
  }, [])

  useEffect(
    () => () => {
      trunkMat.dispose()
      canopyMat.dispose()
      canopyGeo.dispose()
    },
    [trunkMat, canopyMat, canopyGeo],
  )

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    const a = new THREE.Color(canopyA)
    const b = new THREE.Color(canopyB)
    blobs.forEach((bl, i) => {
      dummy.position.set(bl.x, bl.y, bl.z)
      dummy.scale.setScalar(bl.s)
      dummy.rotation.set(0, bl.tint * Math.PI, 0)
      dummy.updateMatrix()
      canopyRef.current?.setMatrixAt(i, dummy.matrix)
      color.copy(a).lerp(b, bl.tint)
      canopyRef.current?.setColorAt(i, color)
    })
    if (canopyRef.current) {
      canopyRef.current.instanceMatrix.needsUpdate = true
      if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true
    }
  }, [blobs, canopyA, canopyB])

  const baseY = heightAt(position[0], position[2]) + position[1]

  return (
    <group position={[position[0], baseY, position[2]]}>
      <mesh material={trunkMat} position={[0, 3.4, 0]}>
        <cylinderGeometry args={[0.55, 1.2, 7, 7]} />
      </mesh>
      <mesh material={trunkMat} position={[1.7, 5.0, 0.3]} rotation={[0.2, 0, -0.95]}>
        <cylinderGeometry args={[0.14, 0.3, 3.2, 5]} />
      </mesh>
      <mesh material={trunkMat} position={[-1.6, 5.6, -0.4]} rotation={[-0.15, 0, 0.9]}>
        <cylinderGeometry args={[0.12, 0.26, 2.9, 5]} />
      </mesh>
      <instancedMesh
        ref={canopyRef}
        args={[canopyGeo, canopyMat, blobs.length]}
        frustumCulled={false}
      />
    </group>
  )
}
