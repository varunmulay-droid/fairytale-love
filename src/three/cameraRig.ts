import * as THREE from 'three'

/**
 * Scenes publish the camera pose they want every frame;
 * CameraDirector follows it with cinematic damping (or snaps after a cut).
 */
export const cameraRig = {
  position: new THREE.Vector3(0, 3, 22),
  target: new THREE.Vector3(0, 2, 0),
  version: 0,
}

/** Call once when a scene mounts so the camera cuts (no long fly-through terrain). */
export function snapCamera(position: THREE.Vector3, target: THREE.Vector3) {
  cameraRig.position.copy(position)
  cameraRig.target.copy(target)
  cameraRig.version++
}
