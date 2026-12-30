import * as THREE from "three";

/**
 * Low-poly animated Yamuna River water GLSL shader.
 * Renders subtle rippling waves with long warm-gold (#C9A24B) and deep-blue
 * vertical reflection streaks beneath the Signature Bridge that intensify as
 * `uProgress` moves from Arrival (0.0) through Golden Hour (0.5) to Night (1.0).
 */

export const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMotion;

  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float t = uTime * 0.65 * uMotion;

    float w1 = sin(pos.x * 0.14 + t * 0.9) * cos(pos.y * 0.21 + t * 0.6);
    float w2 = sin((pos.x * 0.08 - pos.y * 0.16) + t * 1.15);
    float wave = (w1 * 0.6 + w2 * 0.4) * 0.12;
    pos.z += wave;
    vWave = wave;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uMotion;

  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vWave;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  float noise1(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash(i), hash(i + 1.0), u);
  }

  vec3 blend3(vec3 dayCol, vec3 goldenCol, vec3 nightCol, float p) {
    float t1 = smoothstep(0.0, 0.50, p);
    float t2 = smoothstep(0.46, 0.96, p);
    return mix(mix(dayCol, goldenCol, t1), nightCol, t2);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float t = uTime * uMotion;

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 2.4);

    // Base Yamuna river tones across the 3 scroll chapters
    vec3 deepColor = blend3(
      vec3(0.11, 0.21, 0.31),   // Day slate blue
      vec3(0.06, 0.13, 0.23),   // Golden Hour deep river
      vec3(0.022, 0.058, 0.112), // Night abyssal navy
      p
    );

    vec3 reflectSky = blend3(
      vec3(0.46, 0.58, 0.70),   // Day sky bounce
      vec3(0.62, 0.44, 0.34),   // Golden Hour amber sky
      vec3(0.08, 0.18, 0.32),   // Night blue sheen
      p
    );

    vec3 color = mix(deepColor, reflectSky, fresnel * 0.62);

    // Fine rippling horizontal shimmer bands
    float rip1 = sin(vWorldPos.z * 0.85 + t * 0.85 + vWorldPos.x * 0.06);
    float rip2 = sin(vWorldPos.z * 1.95 - t * 1.15 + vWorldPos.x * 0.22);
    float shimmer = 0.5 + 0.5 * (rip1 * 0.65 + rip2 * 0.35);

    // Vertical reflection streaks along world X (aligned under bridge deck lamps & pylon)
    float streakDistort = (rip1 * 0.5 + rip2 * 0.3) * 0.65;
    float nightGain = mix(0.22, 1.0, smoothstep(0.18, 0.90, p));

    // Gold reflection streaks (#C9A24B) from bridge lamps and lit pylon (x ~ -16..-8 in mirrored coords)
    vec3 goldColor = vec3(0.788, 0.635, 0.294);
    float goldMask = 0.0;

    // Pylon reflection column (aligned right-of-centre under mirrored pylon)
    float pylonCol = exp(-pow((vWorldPos.x + 14.5 + streakDistort) / 4.2, 2.0));
    goldMask += pylonCol * 0.95;

    // Regular bridge deck streetlamp columns
    float lampPattern = abs(sin((vWorldPos.x + streakDistort * 0.5) * 0.26));
    float lampStreaks = pow(1.0 - lampPattern, 12.0);
    float zFade = smoothstep(2.0, 26.0, vWorldPos.z) * (1.0 - smoothstep(52.0, 88.0, vWorldPos.z));
    goldMask += lampStreaks * zFade * 0.72;

    // Long broad golden-hour horizon reflection
    float goldenSunCol = exp(-pow((vWorldPos.x + 24.0 + streakDistort * 1.4) / 14.0, 2.0));
    float goldenPeak = (1.0 - smoothstep(0.56, 0.96, p)) * smoothstep(0.08, 0.48, p);
    goldMask += goldenSunCol * goldenPeak * 0.65;

    // Apply rippling broken-reflection sparkle
    float sparkle = smoothstep(0.24, 0.88, shimmer);
    color += goldColor * goldMask * sparkle * nightGain * 0.78;

    // Cool deep-blue & steel-blue reflection ribbons intensifying at night
    vec3 blueStreakColor = vec3(0.18, 0.36, 0.58);
    float blueBands = pow(0.5 + 0.5 * sin(vWorldPos.x * 0.17 + noise1(vWorldPos.z * 0.12 + t * 0.15) * 2.4), 5.0);
    color += blueStreakColor * blueBands * sparkle * smoothstep(0.35, 0.95, p) * 0.42;

    // Subtle crest highlight from vertex waves
    color += mix(vec3(0.24, 0.38, 0.52), goldColor, p * 0.45) * max(vWave, 0.0) * 0.85;

    // Gentle distance fog blend toward horizon
    float fogFactor = smoothstep(46.0, 108.0, vWorldPos.z);
    vec3 fogCol = blend3(
      vec3(0.70, 0.72, 0.72),
      vec3(0.62, 0.44, 0.34),
      vec3(0.055, 0.125, 0.215),
      p
    );
    color = mix(color, fogCol, fogFactor * 0.75);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createYamunaWaterMaterial(initialProgress = 0.45): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: WATER_VERTEX_SHADER,
    fragmentShader: WATER_FRAGMENT_SHADER,
    toneMapped: false,
    uniforms: {
      uProgress: { value: initialProgress },
      uTime: { value: 0 },
      uMotion: { value: 1 },
    },
  });
}
