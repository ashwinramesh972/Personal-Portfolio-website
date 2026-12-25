// Small programs that run on the graphics card.

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
`

// Colour of the sky in a direction. The fog uses it too, so the ground melts into the horizon.
const SKY = `
uniform vec3 uSkyTop, uSkyLow, uSunDir, uSunCol;
vec3 skyColour(vec3 d) {
  float h = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(uSkyLow, uSkyTop, 1.0 - pow(1.0 - h, 4.5));
  return c + uSunCol * 0.10 * pow(max(dot(normalize(vec3(d.x, d.y * 0.6, d.z)), uSunDir), 0.0), 9.0) * (1.0 - h);
}
// Linear light to screen colour, with a trace of noise so dark gradients show no bands.
vec3 toScreen(vec3 c, vec2 p) {
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  float n = fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)) + n / 170.0;
}
`

export const SOLID = {
  vertex: `${HEAD}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec3 aColour;
layout(location=3) in float aGlow; layout(location=4) in vec2 aUv;
uniform mat4 uModel, uView, uShadow; uniform vec4 uWave; uniform float uTime;
out vec3 vPos, vNormal, vColour; out vec4 vShadow; out vec2 vUv; flat out float vGlow;
void main() {
  vec3 p = aPos;
  // Cloth: uWave.x is the strength, further from the pole moves more
  p.z += uWave.x * p.x * sin(p.x * 3.2 - uTime * 5.5 + p.y) * 0.16;
  vec4 world = uModel * vec4(p, 1.0);
  vPos = world.xyz; vNormal = mat3(uModel) * aNormal; vColour = aColour; vGlow = aGlow; vUv = aUv;
  vShadow = uShadow * vec4(world.xyz + normalize(vNormal) * 0.05, 1.0);
  gl_Position = uView * world;
}`,
  fragment: `${HEAD}${SKY}
in vec3 vPos, vNormal, vColour; in vec4 vShadow; in vec2 vUv; flat in float vGlow;
uniform sampler2DShadow uShadowMap; uniform sampler2D uSigns, uScreen;
uniform vec3 uEye, uAmbTop, uAmbLow, uTint; uniform vec4 uLamp[4]; uniform vec3 uLampCol[4];
uniform float uTime, uNear, uWalked, uFog, uShadows, uIsScreen, uLight;
out vec4 colour;
float shade() {
  vec3 p = vShadow.xyz * 0.5 + 0.5;
  if (uShadows < 0.5 || p.z > 1.0) return 1.0;
  vec2 fromEdge = smoothstep(vec2(0.0), vec2(0.08), min(p.xy, 1.0 - p.xy));
  float t = 0.0; vec2 s = vec2(1.0 / 1536.0);
  t += texture(uShadowMap, vec3(p.xy + s * vec2(-0.7, -1.3), p.z - 0.0012));
  t += texture(uShadowMap, vec3(p.xy + s * vec2(1.3, -0.7), p.z - 0.0012));
  t += texture(uShadowMap, vec3(p.xy + s * vec2(0.7, 1.3), p.z - 0.0012));
  t += texture(uShadowMap, vec3(p.xy + s * vec2(-1.3, 0.7), p.z - 0.0012));
  return mix(1.0, t * 0.25, fromEdge.x * fromEdge.y);
}
void main() {
  if (uIsScreen > 0.5) { colour = vec4(toScreen(pow(texture(uScreen, vUv).rgb, vec3(2.2)) * uNear * 1.1, gl_FragCoord.xy), 1.0); return; }
  vec3 n = normalize(gl_FrontFacing ? vNormal : -vNormal);
  if (uLight > 0.0) {
    // A figure made of light: bright at the edges, with slow bands moving up through it
    float rim = pow(1.0 - abs(dot(n, normalize(uEye - vPos))), 1.5);
    float band = 0.88 + 0.12 * sin(vPos.y * 26.0 - uTime * 2.4);
    vec3 glow = mix(vec3(0.05, 0.42, 0.37), vec3(0.75, 1.0, 0.93), rim * 0.85 + 0.15 * uLight);
    colour = vec4(toScreen(glow * band * (0.3 + uLight * 1.15), gl_FragCoord.xy), 1.0); return;
  }
  vec3 base = vColour * uTint; vec3 light = vec3(0.0); float ink = 0.0;
  // Surfaces without a picture carry -1 here
  if (vUv.x > -0.5 && vGlow < 3.5) { ink = texture(uSigns, vUv).a; if (ink < 0.03) discard; }

  float sun = max(dot(n, uSunDir), 0.0);
  if (sun > 0.0) sun *= shade();
  light += uSunCol * sun + mix(uAmbLow, uAmbTop, n.y * 0.5 + 0.5);
  for (int i = 0; i < 4; i++) {
    vec3 to = uLamp[i].xyz - vPos; float d2 = dot(to, to);
    light += uLampCol[i] * uLamp[i].w * (max(dot(n, to * inversesqrt(d2)), 0.0) * 0.85 + 0.15) / (1.0 + d2 * 0.55);
  }
  vec3 toEye = normalize(uEye - vPos);
  // A thin edge of sky light keeps shapes readable against dark ground
  light += uAmbTop * pow(1.0 - max(dot(n, toEye), 0.0), 3.0) * 0.8;
  vec3 c = base * light;

  if (vGlow > 3.5) {
    float lit = 1.0 - smoothstep(uWalked - 0.02, uWalked + 0.02, vUv.y);
    float pulse = exp(-abs(uWalked - vUv.y) * 0.9);
    c = mix(base * 0.10 + c * 0.2, base * (1.0 + pulse * 1.2), lit);
  } else if (vGlow >= 2.0) {
    float beat = step(0.36, fract(sin(floor(uTime * 1.7 + vGlow * 40.0) * 12.9 + vGlow * 311.0) * 4375.5));
    c = mix(c, base * (0.25 + beat * 1.5), uNear);
  } else if (vGlow > 0.0) {
    c = mix(c, base * 1.25 * vGlow, uNear);
  }

  float far = length(uEye - vPos);
  float fog = 1.0 - exp(-pow(far * uFog, 1.7));
  c = mix(c, skyColour(normalize(vPos - uEye) * vec3(1.0, 0.4, 1.0)), fog);
  colour = vec4(toScreen(c, gl_FragCoord.xy), ink > 0.0 ? ink : 1.0);
}`,
}

export const SHADOW = {
  vertex: `${HEAD}
layout(location=0) in vec3 aPos; uniform mat4 uModel, uShadow;
void main() { gl_Position = uShadow * uModel * vec4(aPos, 1.0); }`,
  fragment: `${HEAD} void main() {}`,
}

export const BACKDROP = {
  vertex: `${HEAD}
out vec2 vAt;
void main() { vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); vAt = p; gl_Position = vec4(p, 0.9999, 1.0); }`,
  fragment: `${HEAD}${SKY}
in vec2 vAt; uniform vec3 uForward, uRight, uUp; uniform vec4 uLens; uniform float uStars, uMoon; out vec4 colour;
void main() {
  vec3 d = normalize(uForward + uRight * (vAt.x - uLens.z) * uLens.x + uUp * (vAt.y - uLens.w) * uLens.y);
  vec3 c = skyColour(d);
  if (uStars > 0.0 && d.y > 0.02) {
    vec3 g = d * 95.0, cell = floor(g), f = fract(g) - 0.5;
    float r = fract(sin(dot(cell, vec3(12.98, 78.23, 45.16))) * 43758.54);
    c += step(0.988, r) * smoothstep(0.24, 0.0, length(f)) * uStars * (0.4 + fract(r * 91.0)) * smoothstep(0.02, 0.3, d.y);
  }
  float a = acos(clamp(dot(d, uSunDir), -1.0, 1.0));
  float disc = smoothstep(0.046, 0.043, a);
  // The moon is a disc with a second disc cut out of it
  float bite = smoothstep(0.040, 0.037, acos(clamp(dot(d, normalize(uSunDir + uUp * 0.014 + uRight * 0.022)), -1.0, 1.0)));
  c += disc * mix(uSunCol * 0.9 + 0.35, vec3(0.75, 0.86, 0.9) * (1.0 - bite), uMoon) * step(0.0, d.y);
  colour = vec4(toScreen(c, gl_FragCoord.xy), 1.0);
}`,
}
