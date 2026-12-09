import * as THREE from 'three'

/** Deterministic PRNG — the forest is the same forest on every visit. */
export function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = hash2(xi, yi)
  const b = hash2(xi + 1, yi)
  const c = hash2(xi, yi + 1)
  const d = hash2(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

/** Cheap CPU value-noise fbm, used for terrain and placement logic. */
export function fbm2(x: number, y: number, octaves = 4): number {
  let v = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < octaves; i++) {
    v += amp * valueNoise(x * f, y * f)
    f *= 2.03
    amp *= 0.5
  }
  return v
}

export interface GroundConfig {
  size: number
  segments: number
  amp: number
  seed: number
  /** 0..1 per point — how much of the height applies (paths stay flat). */
  mask?: (x: number, z: number) => number
  colorAt: (x: number, z: number, h: number) => THREE.Color
}

export interface Ground {
  geometry: THREE.PlaneGeometry
  heightAt: (x: number, z: number) => number
}

/** Builds a displaced, vertex-coloured ground plane plus its height function. */
export function createGround({
  size,
  segments,
  amp,
  seed,
  mask,
  colorAt,
}: GroundConfig): Ground {
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments)
  geometry.rotateX(-Math.PI / 2)
  const pos = geometry.attributes.position as THREE.BufferAttribute
  const colors = new Float32Array(pos.count * 3)

  const heightAt = (x: number, z: number) => {
    const base = (fbm2(x * 0.045 + seed, z * 0.045 - seed * 0.37, 4) - 0.5) * 2
    const m = mask ? mask(x, z) : 1
    return base * amp * m
  }

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const h = heightAt(x, z)
    pos.setY(i, h)
    const c = colorAt(x, z, h)
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return { geometry, heightAt }
}
