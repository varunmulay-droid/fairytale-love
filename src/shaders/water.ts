/**
 * The lake — three crossing wave trains displaced in the vertex shader with
 * analytic normals, fresnel against the sky, a moonlight glitter path and a
 * hint of foam shimmer. Fades into the scene fog like everything else.
 */

export const waterVertexShader = /* glsl */ `
#include <fog_pars_vertex>

uniform float uTime;

varying vec3 vNormalW;
varying vec3 vWorldPos;

void main() {
  vec3 p = position; // geometry is pre-rotated to lie in XZ: y is up
  vec2 q = p.xz;
  float t = uTime;

  float h = 0.0;
  vec2 grad = vec2(0.0);

  vec2 d1 = normalize(vec2(1.0, 0.35));
  float w1 = dot(q, d1) * 0.16 + t * 0.9;
  h += sin(w1) * 0.14;
  grad += d1 * (0.16 * 0.14) * cos(w1);

  vec2 d2 = normalize(vec2(-0.6, 1.0));
  float w2 = dot(q, d2) * 0.23 - t * 0.7;
  h += sin(w2) * 0.09;
  grad += d2 * (0.23 * 0.09) * cos(w2);

  vec2 d3 = normalize(vec2(0.2, -1.0));
  float w3 = dot(q, d3) * 0.52 + t * 1.6;
  h += sin(w3) * 0.035;
  grad += d3 * (0.52 * 0.035) * cos(w3);

  p.y += h;
  vec3 n = normalize(vec3(-grad.x, 1.0, -grad.y));
  vNormalW = normalize(mat3(modelMatrix) * n);

  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorldPos = world.xyz;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;

  #include <fog_vertex>
}
`

export const waterFragmentShader = /* glsl */ `
#include <fog_pars_fragment>

uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uSkyColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform float uTime;

varying vec3 vNormalW;
varying vec3 vWorldPos;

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
    p = p * 2.03 + 9.7;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float fres = pow(1.0 - max(dot(V, N), 0.0), 3.0);

  vec3 col = mix(uDeep, uShallow, 0.35 + 0.65 * fres);
  col = mix(col, uSkyColor, fres * 0.6);

  // the moonlight path — a long specular glitter toward the light
  vec3 R = reflect(-V, N);
  float g = max(dot(R, normalize(uLightDir)), 0.0);
  float glint = pow(g, 260.0) * 2.6 + pow(g, 42.0) * 0.22;
  float sp = fbm(vWorldPos.xz * 2.6 + uTime * 0.35);
  glint *= 0.55 + 0.45 * sp;
  col += uLightColor * glint;

  // faint drifting foam
  float foam = smoothstep(0.72, 1.0, fbm(vWorldPos.xz * 0.9 - uTime * 0.05)) * 0.05;
  col += uSkyColor * foam;

  gl_FragColor = vec4(col, 1.0);

  #include <fog_fragment>
}
`
