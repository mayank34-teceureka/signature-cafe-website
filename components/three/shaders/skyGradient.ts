import * as THREE from "three";

/**
 * 3-Stop Smooth Sky Gradient Shader
 * Adapted from ShaderGradient's smooth multi-stop interpolation + subtle
 * classic Perlin drift (see packages/shadergradient/src/shaders/defaults/plane).
 *
 * Driven by a single `uProgress` uniform (0.0 -> 1.0):
 *  - 0.00 (04:30 PM Arrival): crisp daylight blue-grey -> sunlit cream horizon
 *  - 0.50 (Golden Hour):      twilight slate blue -> dusty rose -> glowing amber
 *  - 1.00 (After Dark):       deep midnight zenith -> #0B1D33 -> faint warm horizon
 */

export const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vDir;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uMotion;

  varying vec3 vWorldPos;
  varying vec3 vDir;

  // Compact 2D value noise (adapted from organic cloud drift aesthetic)
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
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
      v += a * noise2(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  vec3 blend3(vec3 dayCol, vec3 goldenCol, vec3 nightCol, float p) {
    float t1 = smoothstep(0.0, 0.50, p);
    float t2 = smoothstep(0.46, 0.96, p);
    return mix(mix(dayCol, goldenCol, t1), nightCol, t2);
  }

  void main() {
    vec3 dir = normalize(vDir);
    float h = clamp(dir.y, -0.05, 1.0);
    float p = clamp(uProgress, 0.0, 1.0);

    // 3-stop sky palette (zenith, mid-band, horizon)
    vec3 zenith = blend3(
      vec3(0.24, 0.39, 0.55),   // Arrival daylight blue-grey
      vec3(0.11, 0.22, 0.37),   // Golden Hour twilight slate
      vec3(0.022, 0.062, 0.125), // Night zenith
      p
    );

    vec3 mid = blend3(
      vec3(0.48, 0.60, 0.71),   // Arrival airy haze
      vec3(0.44, 0.35, 0.43),   // Golden Hour dusty mauve
      vec3(0.043, 0.114, 0.200), // Night Signature navy #0B1D33
      p
    );

    vec3 horizon = blend3(
      vec3(0.84, 0.80, 0.73),   // Arrival sunlit haze
      vec3(0.90, 0.57, 0.26),   // Golden Hour amber
      vec3(0.13, 0.20, 0.30),   // Night Delhi city glow over river
      p
    );

    // Smooth atmospheric vertical gradient
    float midBand = smoothstep(0.0, 0.24, h);
    float topBand = smoothstep(0.16, 0.78, h);
    vec3 sky = mix(horizon, mid, midBand);
    sky = mix(sky, zenith, topBand);

    // Subtle horizontal ShaderGradient-style atmospheric drift
    float t = uTime * 0.018 * uMotion;
    vec2 cloudUv = dir.xz / max(abs(dir.y) + 0.35, 0.35) * 1.15 + vec2(t, t * 0.35);
    float cloud = fbm(cloudUv);
    float cloudMask = smoothstep(0.03, 0.28, h) * (1.0 - smoothstep(0.45, 0.82, h));
    vec3 cloudTint = blend3(
      vec3(0.95, 0.94, 0.91),
      vec3(0.96, 0.68, 0.40),
      vec3(0.09, 0.16, 0.27),
      p
    );
    sky = mix(sky, cloudTint, smoothstep(0.46, 0.80, cloud) * cloudMask * mix(0.24, 0.10, p));

    // Directional solar / golden-hour glow low to the right behind Signature Bridge
    vec3 sunDir = normalize(mix(vec3(-0.42, 0.32, 0.85), vec3(-0.56, 0.055, 0.82), smoothstep(0.0, 0.75, p)));
    float sunDot = max(dot(dir, sunDir), 0.0);
    float sunHalo = pow(sunDot, mix(6.0, 14.0, p));
    float sunGlowStrength = (1.0 - smoothstep(0.60, 0.98, p)) * mix(0.42, 0.68, smoothstep(0.0, 0.48, p));
    vec3 sunColor = mix(vec3(1.0, 0.94, 0.82), vec3(1.0, 0.62, 0.26), smoothstep(0.0, 0.55, p));
    sky += sunColor * sunHalo * sunGlowStrength;

    // Subtle horizon golden rim fading into deep #0B1D33 at night
    float horizonGlow = exp(-abs(h - 0.015) * 11.0);
    sky += vec3(0.788, 0.635, 0.294) * horizonGlow * (0.06 + 0.14 * (1.0 - abs(p - 0.50) * 1.8));

    // Subtle emerging night stars (only above horizon after dusk)
    float starMask = smoothstep(0.68, 0.96, p) * smoothstep(0.10, 0.36, h);
    if (starMask > 0.005) {
      vec2 starGrid = floor(vec2(atan(dir.x, dir.z) * 58.0, dir.y * 85.0));
      float starRand = hash21(starGrid);
      float starBright = smoothstep(0.992, 0.9995, starRand);
      float twinkle = 0.75 + 0.25 * sin(uTime * 1.6 * uMotion + starRand * 80.0);
      sky += vec3(0.96, 0.93, 0.84) * starBright * starMask * twinkle * 0.65;
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export function createSkyGradientMaterial(initialProgress = 0.45): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uProgress: { value: initialProgress },
      uTime: { value: 0 },
      uMotion: { value: 1 },
    },
  });
}
