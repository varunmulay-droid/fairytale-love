import * as THREE from 'three'
import { sharedTime } from './sharedTime'

/**
 * A MeshStandardMaterial with a vertex-shader wind patch: geometry sways by
 * height, and every instance phases by its world position, so the whole
 * forest breathes out of phase like a real one.
 */
export function makeWindMaterial(
  params: THREE.MeshStandardMaterialParameters & { windStrength?: number },
): THREE.MeshStandardMaterial {
  const { windStrength = 0.05, ...rest } = params
  const material = new THREE.MeshStandardMaterial(rest)

  material.customProgramCacheKey = () => `wind-${windStrength}`
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedTime
    shader.uniforms.uWindStrength = { value: windStrength }
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWindStrength;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float windPhase = instanceMatrix[3][0] * 0.31 + instanceMatrix[3][2] * 0.47;
        #else
          float windPhase = 3.7;
        #endif
        float windMask = smoothstep(0.0, 3.0, position.y);
        float sway = sin(uTime * 1.25 + windPhase + position.y * 0.4) * uWindStrength;
        transformed.x += sway * windMask;
        transformed.z += sway * 0.55 * windMask;`,
      )
  }
  return material
}
