// Hero particle shaders — monsoon rain → reservoir terraces → still water.
// Three position attributes are blended per-particle with staggered progress,
// so the morph reads as water being caught, not points teleporting.

export const heroVertex = /* glsl */ `
  uniform float uTime;
  uniform float uMorphTerrace; // 0 rain → 1 terraces
  uniform float uMorphLevel;   // 0 terraces → 1 still water
  uniform float uScroll;       // handoff progress (camera does most of this)
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uPointer;       // pointer on the water plane (world)
  uniform float uPointerActive;

  attribute vec3 aRain;
  attribute vec3 aTerrace;
  attribute vec3 aLevel;
  attribute vec4 aSeed; // x: size, y: speed, z: stagger, w: glint

  varying float vGlint;
  varying float vSettle;
  varying float vDepthFade;

  void main() {
    float seedStagger = aSeed.z;

    // --- phase A: monsoon rain (chaotic, diagonal, wrapping) -------------
    float fallSpeed = 5.0 + aSeed.y * 4.0;
    float rainY = mod(aRain.y - uTime * fallSpeed, 16.0) - 3.0;
    vec3 rainPos = vec3(
      aRain.x + rainY * 0.14 + sin(uTime * 0.8 + seedStagger * 6.2831) * 0.35,
      rainY,
      aRain.z + cos(uTime * 0.6 + seedStagger * 6.2831) * 0.25
    );

    // --- staggered morph progress (water arrives, it doesn't teleport) ---
    float t1 = smoothstep(0.0, 1.0, clamp(uMorphTerrace * 1.35 - seedStagger * 0.35, 0.0, 1.0));
    float t2 = smoothstep(0.0, 1.0, clamp(uMorphLevel * 1.35 - seedStagger * 0.35, 0.0, 1.0));

    vec3 pos = mix(rainPos, aTerrace, t1);
    pos = mix(pos, aLevel, t2);

    // --- phase C: still water — barely-there swell + pointer ripple ------
    float swell = sin(pos.x * 0.55 + uTime * 0.6) * cos(pos.z * 0.7 + uTime * 0.45);
    pos.y += swell * 0.05 * t2;

    float pointerDist = distance(pos.xz, uPointer.xz);
    float ripple = exp(-pointerDist * 1.1) * sin(pointerDist * 7.0 - uTime * 5.0);
    pos.y += ripple * 0.14 * t2 * uPointerActive;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = uSize * (0.6 + aSeed.x) * uPixelRatio * (6.0 / -mvPosition.z);

    vGlint = step(0.985, aSeed.w);
    vSettle = t2;
    vDepthFade = smoothstep(26.0, 9.0, -mvPosition.z);
  }
`

export const heroFragment = /* glsl */ `
  uniform vec3 uColorRain;
  uniform vec3 uColorSand;
  uniform vec3 uColorBrass;

  varying float vGlint;
  varying float vSettle;
  varying float vDepthFade;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.32, d);
    if (disc < 0.001) discard;

    // rain slate while falling, settling toward dimmed sandstone water —
    // the field must stay quiet enough to read type over
    vec3 color = mix(uColorRain * 0.85, uColorSand * 0.6, vSettle * 0.6);
    // brass glints, pushed past 1.0 so Bloom picks them up
    color = mix(color, uColorBrass * 1.8, vGlint);

    float alpha = disc * vDepthFade * (0.3 + vSettle * 0.15 + vGlint * 0.35);
    gl_FragColor = vec4(color, alpha);
  }
`
