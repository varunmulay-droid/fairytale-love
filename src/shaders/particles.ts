/**
 * GPU particle shaders — every particle system in the fairytale:
 * stars, fireflies, flowers, falling petals and the golden heart.
 */

/* ------------------------------------------------------------------ stars */

export const starsVertexShader = /* glsl */ `
attribute float aSeed;
attribute float aSize;
uniform float uTime;
uniform float uPixelRatio;

varying float vTwinkle;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float tw = 0.55 + 0.45 * sin(uTime * (0.5 + fract(aSeed) * 1.9) + aSeed * 11.0);
  vTwinkle = tw;
  gl_PointSize = aSize * uPixelRatio * clamp(240.0 / -mv.z, 0.7, 4.5);
  gl_Position = projectionMatrix * mv;
}
`

export const starsFragmentShader = /* glsl */ `
varying float vTwinkle;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.06, d);
  vec3 col = mix(vec3(0.72, 0.8, 1.0), vec3(1.0, 0.9, 0.74), fract(vTwinkle * 2.13));
  gl_FragColor = vec4(col, a * vTwinkle);
}
`

/* -------------------------------------------------------------- fireflies */

export const firefliesVertexShader = /* glsl */ `
attribute float aSeed;
attribute float aScale;
uniform float uTime;
uniform float uSize;
uniform float uSpeed;
uniform float uPixelRatio;

varying float vGlow;

void main() {
  vec3 p = position;
  float t = uTime * uSpeed;
  p.x += sin(t * 0.7 + aSeed * 12.9) * 1.5;
  p.y += sin(t * 0.9 + aSeed * 7.1) * 0.9;
  p.z += cos(t * 0.6 + aSeed * 5.3) * 1.5;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float tw = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (1.0 + fract(aSeed * 3.1) * 2.0) + aSeed * 17.0));
  vGlow = tw;

  gl_PointSize = uSize * aScale * uPixelRatio * clamp(30.0 / -mv.z, 0.35, 4.0);
  gl_Position = projectionMatrix * mv;
}
`

export const firefliesFragmentShader = /* glsl */ `
uniform vec3 uColor;

varying float vGlow;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float core = smoothstep(0.5, 0.0, d);
  float glow = pow(core, 3.0);
  gl_FragColor = vec4(uColor * (glow * 2.1 + core * 0.3), glow * vGlow);
}
`

/* --------------------------------------------------------------- flowers */

export const flowersVertexShader = /* glsl */ `
attribute float aSeed;
attribute float aScale;
attribute vec3 aColor;
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vSeed;

void main() {
  vec3 p = position;
  p.x += sin(uTime * 0.8 + aSeed * 21.0) * 0.12;
  p.z += cos(uTime * 0.7 + aSeed * 13.0) * 0.12;

  vColor = aColor;
  vSeed = aSeed;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * aScale * uPixelRatio * clamp(26.0 / -mv.z, 0.5, 3.6);
  gl_Position = projectionMatrix * mv;
}
`

export const flowersFragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vSeed;

void main() {
  vec2 p = gl_PointCoord - 0.5;
  p.y *= 1.18;
  float r = length(p);
  float ang = atan(p.y, p.x);

  // five-petal blossom drawn in the sprite itself
  float petal = 0.30 + 0.14 * cos(5.0 * ang + 1.57);
  float shape = smoothstep(petal, petal - 0.06, r);
  float center = smoothstep(0.085, 0.04, r);

  vec3 col = vColor * (0.78 + 0.22 * sin(vSeed * 40.0));
  col = mix(col, vec3(1.0, 0.88, 0.55), center * 0.9);

  gl_FragColor = vec4(col, max(shape, center));
}
`

/* ---------------------------------------------------------------- petals */

export const petalsVertexShader = /* glsl */ `
attribute float aSeed;
attribute float aScale;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixelRatio;

varying vec3 vColor;

void main() {
  vec3 p = position;
  float fall = fract(uTime * (0.05 + fract(aSeed) * 0.05) + aSeed * 7.31);
  p.y = mix(9.0, 0.1, fall);
  p.x += sin(uTime * 0.9 + aSeed * 43.0) * 1.1;
  p.z += cos(uTime * 0.7 + aSeed * 29.0) * 1.1;

  vColor = aColor;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aScale * uPixelRatio * clamp(26.0 / -mv.z, 0.5, 3.2);
  gl_Position = projectionMatrix * mv;
}
`

export const petalsFragmentShader = /* glsl */ `
varying vec3 vColor;

void main() {
  vec2 p = gl_PointCoord - 0.5;
  p.x *= 1.25;
  float r = length(p);
  float shape = smoothstep(0.42, 0.36, r);
  vec3 col = mix(vColor, vColor * 1.35, smoothstep(0.36, 0.05, r));
  gl_FragColor = vec4(col, shape * 0.92);
}
`

/* --------------------------------------------------- the golden heart ---- */

export const heartParticlesVertexShader = /* glsl */ `
attribute vec3 aScatter;
attribute vec3 aHeart;
attribute float aSeed;
uniform float uTime;
uniform float uForm;   // 0 = drifting galaxy, 1 = gathered heart
uniform float uBurst; // radial shockwave, 0..1
uniform float uBeat;  // heartbeat amplitude
uniform float uPixelRatio;

varying float vAlpha;
varying float vSeed;

void main() {
  // a slow galaxy drifting around the heart
  float ang = uTime * (0.04 + fract(aSeed) * 0.06) + aSeed * 6.2831;
  float c = cos(ang);
  float s = sin(ang);
  vec3 galaxy = aScatter;
  galaxy.xz = mat2(c, -s, s, c) * galaxy.xz;
  galaxy.y += sin(uTime * 0.5 + aSeed * 36.0) * 1.4;

  vec3 heart = aHeart;
  heart *= 1.0 + uBeat * 0.05 * sin(uTime * 2.4);

  vec3 p = mix(galaxy, heart, uForm);

  // the shockwave when she says yes
  vec3 dir = normalize(p + vec3(0.0, 0.0001, 0.0));
  p += dir * uBurst * (2.0 + fract(aSeed * 7.7) * 7.0);

  vAlpha = 0.55 + 0.45 * sin(uTime * (1.0 + fract(aSeed * 3.3)) + aSeed * 20.0);
  vSeed = aSeed;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (1.6 + fract(aSeed * 5.1) * 2.6) * uPixelRatio * clamp(46.0 / -mv.z, 0.5, 4.0);
  gl_Position = projectionMatrix * mv;
}
`

export const heartParticlesFragmentShader = /* glsl */ `
varying float vAlpha;
varying float vSeed;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float core = smoothstep(0.5, 0.0, d);
  float glow = pow(core, 2.6);

  vec3 gold = vec3(1.0, 0.82, 0.5);
  vec3 rose = vec3(1.0, 0.45, 0.6);
  vec3 col = mix(gold, rose, 0.5 + 0.5 * sin(vSeed * 12.9));

  gl_FragColor = vec4(col * (glow * 2.0 + core * 0.25), glow * vAlpha);
}
`
