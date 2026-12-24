export const AURORA_SKY_VERTEX_SHADER = `#version 300 es
precision highp float;

in vec2 aPosition;
out vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const AURORA_SKY_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uMorning;
uniform float uNebulaMix;
uniform float uAuroraMix;
uniform float uAuroraIntensity;
uniform vec2 uParallaxOffset;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float cloudFbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  float norm = 0.0;
  mat2 rot = mat2(0.82, 0.57, -0.57, 0.82);
  for (int i = 0; i < 5; i++) {
    float puff = 0.5 + 0.5 * snoise(p);
    value += amp * (puff * puff * (3.0 - 2.0 * puff));
    norm += amp;
    p = rot * p * 2.12 + vec2(3.1, 7.4);
    amp *= 0.5;
  }
  return value / max(norm, 0.001);
}

vec2 rotate2d(vec2 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c) * p;
}

vec3 evalSkyGradient(vec2 uv, float morning) {
  float y = clamp(1.0 - uv.y, 0.0, 1.0);
  vec3 n0 = vec3(0.027, 0.035, 0.118);
  vec3 n1 = vec3(0.075, 0.094, 0.259);
  vec3 n2 = vec3(0.106, 0.090, 0.251);
  vec3 nightSky = mix(n0, n1, smoothstep(0.0, 0.55, y));
  nightSky = mix(nightSky, n2, smoothstep(0.48, 1.0, y));
  nightSky += vec3(0.024, 0.014, 0.055) * smoothstep(0.2, 0.9, uv.x * (1.0 - uv.y));

  vec3 m0 = vec3(0.408, 0.537, 0.878);
  vec3 m1 = vec3(0.604, 0.710, 0.961);
  vec3 m2 = vec3(0.863, 0.827, 0.973);
  vec3 m3 = vec3(0.969, 0.863, 0.910);
  vec3 morningSky = mix(m0, m1, smoothstep(0.0, 0.36, y));
  morningSky = mix(morningSky, m2, smoothstep(0.32, 0.72, y));
  morningSky = mix(morningSky, m3, smoothstep(0.68, 1.0, y));

  return mix(nightSky, morningSky, morning);
}

vec3 evalNebula(vec2 p, float t, float morning) {
  vec2 diag = rotate2d(p, -0.46);
  float bandMask = exp(-pow(diag.y * 1.65, 2.0));
  vec2 driftA = vec2(t * 0.012, -t * 0.007);
  vec2 driftB = vec2(-t * 0.009, t * 0.006);

  float broadCloud = cloudFbm(diag * 1.55 + driftA);
  float puffCloud = cloudFbm(diag * 3.1 + driftB + vec2(5.2, 2.8));
  float mistDust = cloudFbm(diag * 5.8 - driftA * 0.8 + vec2(11.4, 4.1));

  float softBillow = smoothstep(0.32, 0.78, broadCloud * 0.65 + puffCloud * 0.35);
  float magentaCloud = softBillow * smoothstep(0.30, 0.82, puffCloud) * bandMask;
  float cyanCloud = smoothstep(0.36, 0.82, broadCloud * 0.45 + mistDust * 0.55) * bandMask;
  float coreDust =
    exp(-pow((diag.x - 0.1) * 1.55, 2.0)) *
    exp(-pow(diag.y * 2.45, 2.0)) *
    smoothstep(0.28, 0.80, broadCloud);

  vec3 magentaNight = vec3(0.820, 0.340, 0.910);
  vec3 roseNight = vec3(0.930, 0.540, 0.740);
  vec3 cyanNight = vec3(0.410, 0.880, 0.860);

  vec3 magentaDawn = vec3(0.955, 0.810, 0.945);
  vec3 roseDawn = vec3(0.990, 0.890, 0.940);
  vec3 cyanDawn = vec3(0.790, 0.955, 0.970);

  vec3 magentaCol = mix(magentaNight, magentaDawn, morning);
  vec3 roseCol = mix(roseNight, roseDawn, morning);
  vec3 cyanCol = mix(cyanNight, cyanDawn, morning);

  vec3 cloud = magentaCol * magentaCloud * 0.38 + roseCol * coreDust * 0.34 + cyanCol * cyanCloud * 0.32;
  float morningFade = mix(1.0, 0.38, morning);
  return cloud * morningFade;
}

float evalRibbonProfile(vec2 q, float wave, float sharpness, float heightDecay) {
  float dist = q.y - wave;
  float bottomEdge = smoothstep(-sharpness, 0.015, dist);
  float upperCurtain = exp(-max(dist, 0.0) * heightDecay);
  float lowerFeather = exp(-max(-dist, 0.0) * (heightDecay * 3.6));
  return bottomEdge * upperCurtain + (1.0 - bottomEdge) * lowerFeather * 0.32;
}

vec3 evalAurora(vec2 p, float t, float morning) {
  vec2 q = rotate2d(p, -0.48);
  float warp = snoise(vec2(q.x * 1.15 + t * 0.06, t * 0.05)) * 0.085;
  float sWave = sin(q.x * 2.55 + t * 0.16) * 0.13 + sin(q.x * 1.35 - t * 0.11) * 0.075 + warp;
  float mainRibbon = evalRibbonProfile(q, sWave - 0.02, 0.042, 4.4);
  float secondaryWave = sin(q.x * 1.9 - t * 0.13 + 1.4) * 0.11 + warp * 0.7;
  float upperWisp = evalRibbonProfile(q - vec2(0.0, 0.24), secondaryWave, 0.055, 5.8) * 0.42;
  float lowerWisp = evalRibbonProfile(q + vec2(0.0, 0.28), -secondaryWave * 0.8, 0.065, 5.4) * 0.32;

  float shimmer = 0.78 + 0.22 * snoise(vec2(q.x * 5.2 - t * 0.22, q.y * 3.1));
  float colorBlend = clamp(0.5 + 0.5 * sin(q.x * 1.9 + sWave * 3.2 - t * 0.08), 0.0, 1.0);

  vec3 mintNight = vec3(0.369, 0.918, 0.831);
  vec3 violetNight = vec3(0.851, 0.275, 0.937);
  vec3 mintDawn = vec3(0.755, 0.965, 0.945);
  vec3 violetDawn = vec3(0.960, 0.820, 0.965);

  vec3 mint = mix(mintNight, mintDawn, morning);
  vec3 violet = mix(violetNight, violetDawn, morning);
  vec3 ribbonCol = mix(mint, violet, smoothstep(0.18, 0.85, colorBlend));

  float edgeHighlight = exp(-pow((q.y - (sWave - 0.02)) * 22.0, 2.0)) * 0.34;
  float totalCurtain = (mainRibbon * 0.78 + upperWisp + lowerWisp) * shimmer;
  float morningAttenuation = mix(1.0, 0.38, morning);
  return (ribbonCol * totalCurtain + mix(mint, vec3(0.95, 0.98, 1.0), 0.5) * edgeHighlight) * morningAttenuation;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 centered = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 shifted = centered + uParallaxOffset * 0.06;

  vec3 color = evalSkyGradient(vUv, uMorning);
  if (uNebulaMix > 0.001) {
    color += evalNebula(shifted, uTime, uMorning) * uNebulaMix;
  }
  if (uAuroraMix > 0.001) {
    color += evalAurora(shifted, uTime, uMorning) * uAuroraMix * uAuroraIntensity;
  }

  float vignette = smoothstep(1.38, 0.35, length(centered));
  color *= mix(0.86, 1.0, mix(vignette, 1.0, uMorning * 0.7));

  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;
