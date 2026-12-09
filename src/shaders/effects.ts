/**
 * Atmospheric effects — drifting ground mist, fake volumetric god rays,
 * a soft radial glow for the moon, and the butterfly wing shader.
 */

/* ------------------------------------------------------------------ mist */

export const mistVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const mistFragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform float uTime;
uniform float uOpacity;
uniform float uSeed;

varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 13.7;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv + vec2(uTime * 0.012 + uSeed, uTime * 0.006);
  float n = fbm(uv * 3.4 + uSeed * 7.0);
  float edge = smoothstep(0.0, 0.4, vUv.x) * smoothstep(1.0, 0.6, vUv.x)
             * smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.58, vUv.y);
  float a = smoothstep(0.38, 0.9, n) * edge * uOpacity;
  gl_FragColor = vec4(uColor, a);
}
`

/* -------------------------------------------------------------- god rays */

export const godRayVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const godRayFragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform float uTime;
uniform float uIntensity;
uniform float uSeed;

varying vec2 vUv;

void main() {
  float edge = smoothstep(0.0, 0.42, vUv.x) * smoothstep(1.0, 0.58, vUv.x);
  float fall = pow(vUv.y, 1.45); // brighter toward the light, fading down
  float flicker = 0.7 + 0.3 * sin(uTime * (0.4 + fract(uSeed)) + uSeed * 20.0);
  float a = edge * fall * flicker * uIntensity;
  gl_FragColor = vec4(uColor * a * 1.4, a * 0.55);
}
`

/* ------------------------------------------------------------ moon glow */

export const glowVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const glowFragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform float uStrength;

varying vec2 vUv;

void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = pow(max(1.0 - d, 0.0), 2.6) * uStrength;
  gl_FragColor = vec4(uColor * a, a);
}
`

/* -------------------------------------------------------- butterfly wing */

export const butterflyWingVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const butterflyWingFragmentShader = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;

void main() {
  vec2 p = (vUv - vec2(0.5, 0.38)) * vec2(1.0, 1.5);
  float r = length(p);

  float wing = smoothstep(0.5, 0.44, r);
  float veins = smoothstep(0.045, 0.0, abs(fract(vUv.x * 4.0) - 0.5) * 0.1);

  vec3 col = mix(uColorB, uColorA, smoothstep(0.05, 0.42, r));
  col = mix(col, col * 0.25, veins * 0.5);
  col = mix(col, vec3(0.09, 0.05, 0.04), smoothstep(0.44, 0.5, r)); // dark edge
  col += uColorB * pow(max(1.0 - r * 2.1, 0.0), 2.0) * 0.5;         // shimmer

  gl_FragColor = vec4(col, wing);
}
`
