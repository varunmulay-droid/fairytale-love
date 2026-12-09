/**
 * The sky dome — a single BackSide sphere that renders the gradient of the
 * day, the sun/moon disc and its glow, and (at night) drifting aurora curtains.
 */

export const skyVertexShader = /* glsl */ `
varying vec3 vWorldDir;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldDir = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

export const skyFragmentShader = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uBottom;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uSunDisc;
uniform float uSunGlow;
uniform float uAurora;
uniform float uTime;

varying vec3 vWorldDir;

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
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 19.7;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec3 dir = normalize(vWorldDir);
  float h = dir.y;

  float up = smoothstep(-0.06, 0.5, h);
  vec3 col = mix(uHorizon, uZenith, pow(up, 0.85));
  col = mix(uBottom, col, smoothstep(-0.32, 0.02, h));

  // sun / moon disc and halo
  float d = max(dot(dir, normalize(uSunDir)), 0.0);
  col += uSunColor * pow(d, 320.0) * uSunDisc * 1.6;
  col += uSunColor * pow(d, 7.0) * uSunGlow * 0.28;
  col += uSunColor * pow(d, 1.6) * uSunGlow * 0.06;

  // aurora curtains — rose and violet
  if (uAurora > 0.001) {
    float band = smoothstep(0.06, 0.3, h) * smoothstep(0.98, 0.42, h);
    if (band > 0.001) {
      vec2 uv = dir.xz / max(dir.y, 0.12);
      float t = uTime * 0.045;
      float w = fbm(uv * 1.35 + vec2(t * 0.9, -t * 0.6));
      float curtain = smoothstep(0.38, 0.9, w + 0.22 * sin(uv.x * 3.2 + t * 2.4));
      // one cheap noise instead of a second fbm — the rays read the same
      float rays = 0.6 + 0.4 * vnoise(uv * vec2(6.0, 1.0) + vec2(0.0, t * 2.0));
      vec3 aCol = mix(vec3(1.0, 0.45, 0.72), vec3(0.46, 0.24, 0.78), smoothstep(0.2, 0.95, w));
      aCol = mix(aCol, vec3(0.36, 0.30, 0.88), smoothstep(0.55, 1.0, h));
      col += aCol * curtain * rays * band * uAurora * 0.55;
    }
  }

  gl_FragColor = vec4(col, 1.0);
}
`
