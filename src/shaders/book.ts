/**
 * The turning page of the storybook — parchment with rows of golden "words"
 * written in light, and a glowing heart sigil that blooms across the paper.
 */

export const pageVertexShader = /* glsl */ `
uniform float uCurl; // 0..1, bows the page while it is mid-turn

varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 p = position; // geometry pre-rotated to lie in XZ: y is up
  float bend = pow(clamp(uv.x, 0.0, 1.0), 1.6);
  p.y += bend * uCurl * 1.1;         // the leading edge lifts
  p.z -= bend * bend * uCurl * 0.3; // and gathers slightly toward the spine
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

export const pageFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uGlow;  // intensity of the written light
uniform float uHeart; // heart sigil reveal, 0..1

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

void main() {
  // parchment
  vec3 paper = vec3(0.91, 0.85, 0.76);
  paper *= 0.93 + 0.07 * vnoise(vUv * vec2(46.0, 64.0));

  vec2 vp = vUv - 0.5;
  paper *= 1.0 - 0.4 * dot(vp, vp);

  // rows of golden "words" — the story written in light
  vec2 g = vec2(vUv.x * 9.0, vUv.y * 13.0);
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float dash = smoothstep(0.34, 0.26, abs(f.x)) * smoothstep(0.2, 0.13, abs(f.y));
  float lit = step(hash21(id * 7.31), 0.7);
  float flicker = 0.7 + 0.3 * sin(uTime * 2.2 + hash21(id * 3.7) * 30.0);
  float margin = smoothstep(0.05, 0.14, vUv.x) * smoothstep(0.95, 0.86, vUv.x)
              * smoothstep(0.08, 0.18, vUv.y) * smoothstep(0.92, 0.82, vUv.y);
  float words = dash * lit * margin * uGlow * flicker;

  vec3 col = paper + vec3(1.0, 0.72, 0.82) * words * 1.8;

  // the heart sigil blooming in the middle of the page
  vec2 hp = (vUv - vec2(0.5, 0.56)) * vec2(1.0, 1.25);
  float hx = hp.x * 2.6;
  float hy = hp.y * 2.6;
  float h = pow(hx * hx + hy * hy - 1.0, 3.0) - hx * hx * pow(max(hy, 0.0), 3.0);
  float edge = 1.0 - smoothstep(0.0, 0.3, abs(h));
  float pulse = 0.5 + 0.5 * sin(uTime * 2.4);
  col += vec3(1.0, 0.5, 0.62) * edge * uHeart * (1.4 + pulse);

  gl_FragColor = vec4(col, 1.0);
}
`
