import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { cameraRig } from './cameraRig'

/**
 * Follows the pose published by the active scene with exponential damping —
 * a camera operator with very steady hands. Snaps cleanly on scene cuts.
 */
export default function CameraDirector() {
  const camera = useThree((s) => s.camera)
  const lastVersion = useRef(-1)
  const target = useRef(new THREE.Vector3(0, 2, 0))

  useFrame((_, delta) => {
    if (lastVersion.current !== cameraRig.version) {
      lastVersion.current = cameraRig.version
      camera.position.copy(cameraRig.position)
      target.current.copy(cameraRig.target)
    } else {
      const k = 1 - Math.exp(-2.6 * Math.min(delta, 0.1))
      camera.position.lerp(cameraRig.position, k)
      target.current.lerp(cameraRig.target, k)
    }
    camera.lookAt(target.current)
  })
  return null
}
