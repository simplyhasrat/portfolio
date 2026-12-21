import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Clears ping-pong simulation buffer to exact 16-bit signed zero (128, 0, 128, 0)
const CLEAR_FRAGMENT_SHADER = `
  precision highp float;
  void main() {
    float hi = 128.0 / 255.0;
    gl_FragColor = vec4(hi, 0.0, hi, 0.0);
  }
`;

// Real-time 2D damped cloth wave equation solver (9-point isotropic Laplacian)
// Packed as 16-bit signed fixed-point: .rg = current height, .ba = previous height
const SIM_FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uPrevState;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform vec2 uCursor;
  uniform vec2 uPrevCursor;
  uniform vec2 uCursorVel;
  uniform float uCursorEnergy;
  uniform float uPulseStrength;
  uniform vec2 uPulsePos;
  uniform float uDamping;
  uniform float uTension;
  uniform float uSpringReturn;
  uniform float uDropWave;
  uniform float uTime;

  vec2 encode16(float v) {
    float s = clamp(floor(clamp(v, -1.0, 1.0) * 32767.0 + 32768.5), 0.0, 65535.0);
    float hi = floor(s / 256.0);
    float lo = s - hi * 256.0;
    return vec2(hi, lo) / 255.0;
  }

  float decode16(vec2 c) {
    float hi = floor(c.x * 255.0 + 0.5);
    float lo = floor(c.y * 255.0 + 0.5);
    return (hi * 256.0 + lo - 32768.0) / 32767.0;
  }

  float sampleH(vec2 uv) {
    return decode16(texture2D(uPrevState, clamp(uv, uTexel, 1.0 - uTexel)).rg);
  }

  // Shortest distance from point p to segment a-b (in aspect-corrected space)
  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = dot(ba, ba);
    float h = denom > 1e-6 ? clamp(dot(pa, ba) / denom, 0.0, 1.0) : 0.0;
    return length(pa - ba * h);
  }

  void main() {
    vec4 state = texture2D(uPrevState, vUv);
    float hC = decode16(state.rg);
    float hP = decode16(state.ba);

    float dx = uTexel.x;
    float dy = uTexel.y;

    // 9-point isotropic Laplacian for circular, organic silk wave propagation
    float hL = sampleH(vUv + vec2(-dx, 0.0));
    float hR = sampleH(vUv + vec2( dx, 0.0));
    float hD = sampleH(vUv + vec2(0.0, -dy));
    float hU = sampleH(vUv + vec2(0.0,  dy));
    float hLD = sampleH(vUv + vec2(-dx, -dy));
    float hRD = sampleH(vUv + vec2( dx, -dy));
    float hLU = sampleH(vUv + vec2(-dx,  dy));
    float hRU = sampleH(vUv + vec2( dx,  dy));

    float avg = (hL + hR + hD + hU) * 0.2 + (hLD + hRD + hLU + hRU) * 0.05;

    // Soft edge sponge prevents harsh reflections at screen borders
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float edgeFade = smoothstep(0.0, 0.09, min(edgeX, edgeY));

    float vel = (hC - hP) * mix(0.86, uDamping, edgeFade);
    float nextH = hC + vel + (avg - hC) * uTension;
    nextH *= uSpringReturn;

    // Continuous cursor stroke pushing & dragging silk fabric
    if (uCursorEnergy > 0.002) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 a = vec2(uPrevCursor.x * uAspect, uPrevCursor.y);
      vec2 b = vec2(uCursor.x * uAspect, uCursor.y);
      float segDist = distToSegment(p, a, b);

      // Soft pillowy depression under cursor + gentle crest ahead of movement
      float brush = exp(-segDist * segDist * 28.0);
      nextH -= brush * uCursorEnergy * 0.085;

      // Subtle directional bow-wave ridge pushed forward by dragging hand
      float velMag = length(uCursorVel);
      if (velMag > 0.0005) {
        vec2 dir = normalize(vec2(uCursorVel.x * uAspect, uCursorVel.y));
        vec2 toP = p - b;
        float ahead = dot(toP, dir);
        float ridge = exp(-dot(toP, toP) * 18.0) * smoothstep(-0.08, 0.14, ahead);
        nextH += ridge * min(velMag * 4.5, 0.11) * uCursorEnergy;
      }
    }

    // Expanding radial silk ripple when clicking/tapping
    if (uPulseStrength > 0.002) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 cp = vec2(uPulsePos.x * uAspect, uPulsePos.y);
      float d = length(p - cp);
      float pulse = exp(-d * d * 20.0);
      nextH -= pulse * uPulseStrength * 0.16;
    }

    // Gentle billowing impulse while curtain releases and falls
    if (uDropWave > 0.001) {
      float fallStir = sin(vUv.x * 11.0 + uTime * 2.4) * cos(vUv.y * 5.0 - uTime * 1.9);
      nextH += fallStir * 0.012 * uDropWave;
    }

    nextH = clamp(nextH, -0.94, 0.94);

    // Pack new current & previous heights into exact 16-bit RG / BA channels
    gl_FragColor = vec4(encode16(nextH), encode16(hC));
  }
`;

// Renders the sage pinstriped opening sheet & botanical disc draped over
// the combined GPU wave simulation + ambient flowing silk drape.
const RENDER_FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uSim;
  uniform vec2 uSimSize;
  uniform vec2 uSimTexel;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uAutoDrift;
  uniform float uReducedMotion;
  uniform vec2 uDiscCenter;
  uniform float uDiscRadius;
  uniform float uDropProgress;
  uniform float uDropWave;
  uniform float uDropOriginX;
  uniform float uHoverGlow;
  uniform vec2 uCursor;

  float decode16(vec2 c) {
    float hi = floor(c.x * 255.0 + 0.5);
    float lo = floor(c.y * 255.0 + 0.5);
    return (hi * 256.0 + lo - 32768.0) / 32767.0;
  }

  // Smooth manual bilinear sample of 16-bit packed wave simulation (zero grid banding)
  float sampleSimBilinear(vec2 uv) {
    vec2 clamped = clamp(uv, uSimTexel * 0.5, 1.0 - uSimTexel * 0.5);
    vec2 coord = clamped * uSimSize - 0.5;
    vec2 f = fract(coord);
    // Quintic smoothstep interpolation for ultra-silky curvature
    vec2 sf = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    vec2 base = (floor(coord) + 0.5) * uSimTexel;

    float h00 = decode16(texture2D(uSim, base).rg);
    float h10 = decode16(texture2D(uSim, base + vec2(uSimTexel.x, 0.0)).rg);
    float h01 = decode16(texture2D(uSim, base + vec2(0.0, uSimTexel.y)).rg);
    float h11 = decode16(texture2D(uSim, base + uSimTexel).rg);

    return mix(mix(h00, h10, sf.x), mix(h01, h11, sf.x), sf.y);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Ambient floating silk waves (gentle continuous breathing drape)
  float ambientSilk(vec2 uv) {
    if (uReducedMotion > 0.5) return 0.0;

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y);
    float t = uTime;

    // Double domain-warped flowing cloth S-folds
    vec2 warp1 = vec2(
      sin(p.y * 1.45 + t * 0.31) * 0.32 + cos(p.x * 1.05 - t * 0.23) * 0.18,
      cos(p.x * 1.35 - t * 0.27) * 0.26 + sin(p.y * 1.15 + t * 0.21) * 0.16
    );
    vec2 wp = p + warp1;

    float wave1 = sin(wp.x * 1.85 + wp.y * 0.72 - t * 0.42);
    float wave2 = cos(wp.x * 0.88 - wp.y * 1.78 + t * 0.34);
    float wave3 = sin((wp.x * 1.15 + wp.y * 1.25) * 2.05 - t * 0.49 + 1.3);
    float breath = 0.72 + 0.28 * valueNoise(p * 1.05 + vec2(t * 0.05, -t * 0.035));

    float amp = mix(0.45, 1.18, uAutoDrift);
    float h = (wave1 * 0.028 + wave2 * 0.022 + wave3 * 0.011) * breath * amp;

    // Extra sweeping vertical silk curtain pleats while falling downward
    if (uDropWave > 0.001) {
      vec2 dp = p + vec2(sin(p.y * 1.8 + t * 1.15) * 0.2, 0.0);
      float dropFolds = sin(dp.x * 3.6 + t * 1.5 + dp.y * 0.7) * 0.048
        + cos(dp.x * 6.4 - t * 1.1 + dp.y * 1.3) * 0.02;
      h += dropFolds * uDropWave;
    }

    return h;
  }

  float totalHeight(vec2 uv) {
    float simH = uReducedMotion > 0.5 ? 0.0 : sampleSimBilinear(uv) * 0.26;
    return ambientSilk(uv) + simH;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 px = vec2(1.0 / max(uResolution.x, 1.0), 1.0 / max(uResolution.y, 1.0));

    // --- Falling silk curtain released top edge (click-to-exit) ---
    float fall = 0.0;
    float curtainAlpha = 1.0;
    float distFromEdge = 1.0;

    if (uDropProgress > 0.0001) {
      float p = clamp(uDropProgress, 0.0, 1.0);
      // Natural silk gravity drop with soft air cushion
      fall = p * p * (1.58 - 0.58 * p);
      float lead = exp(-pow((uv.x - uDropOriginX) * 2.0, 2.0)) * 0.08 * uDropWave;
      float edgeWave = (
        sin(uv.x * 3.8 + uTime * 1.55) * 0.056 +
        sin(uv.x * 7.1 - uTime * 1.85 + 0.9) * 0.021
      ) * uDropWave;
      float edgeY = 1.05 - fall * 1.28 - lead + edgeWave;

      distFromEdge = edgeY - uv.y;
      curtainAlpha = smoothstep(-px.y * 2.2, px.y * 2.8, distFromEdge);

      if (curtainAlpha < 0.002) {
        discard;
      }
    }

    // Smooth central-difference normals (filtered slightly for satin continuity)
    float epsX = px.x * 5.0;
    float epsY = px.y * 5.0;
    float hC = totalHeight(uv);
    float hR = totalHeight(uv + vec2(epsX, 0.0));
    float hL = totalHeight(uv - vec2(epsX, 0.0));
    float hU = totalHeight(uv + vec2(0.0, epsY));
    float hD = totalHeight(uv - vec2(0.0, epsY));

    vec2 rawGrad = vec2(hR - hL, hU - hD) * 0.5 / vec2(epsX * aspect, epsY);
    float gradMag = length(rawGrad);
    // Soft rolloff keeps extreme ripple crests silky smooth, never creased
    vec2 grad = rawGrad * (1.85 / (1.0 + gradMag * 0.68));
    vec3 normal = normalize(vec3(-grad.x, -grad.y, 1.0));

    // GPU UV displacement pulls pinstripes & disc smoothly into folds
    vec2 warp = normal.xy * (0.036 + 0.022 * uDropWave);
    float fallShift = fall * 0.68;
    vec2 wuv = vec2(uv.x + warp.x, uv.y + warp.y + fallShift);

    // --- Original sage silk base color (#96A590) ---
    vec3 sageBase = vec3(0.588, 0.647, 0.565);
    float sheetTone = valueNoise(vec2(wuv.x * aspect, wuv.y) * 1.6 + vec2(0.4, 1.1));
    vec3 color = mix(sageBase * 0.96, sageBase * 1.045, sheetTone);

    // --- Delicate cream vertical pinstripes (every 32px, smoothly warped) ---
    float stripeCoord = (wuv.x * uResolution.x) / 32.0;
    float stripeDist = abs(fract(stripeCoord) - 0.5) * 32.0;
    float stripeMask = 1.0 - smoothstep(0.0, 1.55, stripeDist);
    vec3 creamStripe = vec3(0.969, 0.945, 0.898);
    color = mix(color, creamStripe, stripeMask * 0.135);

    // --- Centerpiece Botanical Sage Disc (flows seamlessly inside the sheet) ---
    vec2 fragPx = wuv * uResolution;
    vec2 discCenterPx = uDiscCenter * uResolution;
    vec2 fromCenter = fragPx - discCenterPx;
    float distPx = length(fromCenter);
    float radius = max(uDiscRadius, 1.0);

    // Soft floating shadow beneath the disc
    float shadowDist = length(fromCenter + vec2(0.0, -radius * 0.055));
    float discShadow = (1.0 - smoothstep(radius * 0.72, radius * 1.24, shadowDist)) * 0.22;
    color = mix(color, vec3(0.14, 0.18, 0.14), discShadow);

    float discMask = 1.0 - smoothstep(radius - 1.75, radius + 1.75, distPx);

    if (discMask > 0.001) {
      vec2 discLocal = fromCenter / radius;
      vec2 gradOrigin = vec2(-0.30, 0.30);
      float gDist = length(discLocal - gradOrigin) * 0.72;

      vec3 discLight = vec3(0.498, 0.576, 0.482); // #7F937B
      vec3 discMid = vec3(0.361, 0.439, 0.345);   // #5C7058
      vec3 discDark = vec3(0.263, 0.329, 0.251);  // #435440

      vec3 discCol = mix(discLight, discMid, smoothstep(0.0, 0.62, gDist));
      discCol = mix(discCol, discDark, smoothstep(0.55, 1.15, gDist));

      // Delicate dotted organic moss texture warped along the fabric
      vec2 dotUv1 = fromCenter / 8.0;
      vec2 dotUv2 = (fromCenter + vec2(4.0, 4.0)) / 8.0;
      float dot1 = 1.0 - smoothstep(0.14, 0.32, length(fract(dotUv1) - 0.5));
      float dot2 = 1.0 - smoothstep(0.14, 0.32, length(fract(dotUv2) - 0.5));
      discCol = mix(discCol, vec3(0.784, 0.843, 0.769), dot1 * 0.12);
      discCol = mix(discCol, vec3(0.243, 0.306, 0.235), dot2 * 0.15);

      float mossNoise = valueNoise(discLocal * 4.0 + vec2(2.3, -1.7));
      discCol *= 0.95 + mossNoise * 0.10;

      // Top-left soft inner light
      float glowDist = length(discLocal - vec2(-0.42, 0.42));
      float innerGlow = (1.0 - smoothstep(0.0, 0.85, glowDist)) * 0.16;
      discCol += vec3(0.97, 0.95, 0.90) * innerGlow;

      // Subtle curved edge rim
      float rim = smoothstep(radius - 3.5, radius - 0.5, distPx) * (1.0 - smoothstep(radius - 0.5, radius + 1.0, distPx));
      discCol += vec3(0.92, 0.95, 0.90) * rim * 0.08;

      color = mix(color, discCol, discMask);
    }

    // --- Liquid silk lighting: wrap-diffuse, valley AO & dual satin sheen ---
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 keyLight = normalize(vec3(-0.42, 0.58, 0.70));
    vec3 fillLight = normalize(vec3(0.56, -0.40, 0.72));

    float wrapDiff = clamp((dot(normal, keyLight) + 0.38) / 1.38, 0.0, 1.0);
    float diffuseMod = mix(0.83, 1.15, wrapDiff);
    float valleyShade = clamp(hC * 3.1, -0.10, 0.10);
    color *= diffuseMod + valleyShade;

    vec3 halfKey = normalize(keyLight + viewDir);
    vec3 halfFill = normalize(fillLight + viewDir);

    // Anisotropic-flavored dual sheen band
    float aniso = pow(max(1.0 - abs(dot(normal, normalize(vec3(0.85, 0.52, 0.0)))), 0.0), 4.0);
    float keySpecTight = pow(max(dot(normal, halfKey), 0.0), 15.0);
    float keySpecBroad = pow(max(dot(normal, halfKey), 0.0), 3.8);
    float fillSpec = pow(max(dot(normal, halfFill), 0.0), 8.0);
    float fresnel = pow(1.0 - max(normal.z, 0.0), 2.1);

    vec3 creamSheen = vec3(0.988, 0.972, 0.942);
    vec3 roseTint = vec3(0.935, 0.808, 0.838);
    float sheenScale = mix(0.92, 1.12, discMask);

    color += creamSheen * (keySpecTight * 0.22 + keySpecBroad * 0.075 + aniso * 0.024) * sheenScale;
    color += roseTint * (fillSpec * 0.10 + fresnel * 0.21) * (0.48 + 0.52 * max(uHoverGlow, uAutoDrift * 0.6));

    // Soft tactile luminous bloom around active cursor
    vec2 curP = vec2((uv.x - uCursor.x) * aspect, uv.y - uCursor.y);
    float curGlow = exp(-dot(curP, curP) * 7.5) * 0.045 * uHoverGlow;
    color += creamSheen * curGlow;

    // Curled silk hem highlight & soft underside crease shadow while falling
    if (uDropWave > 0.001) {
      float hemHighlight = (1.0 - smoothstep(0.0, 0.028, distFromEdge)) * 0.34 * uDropWave;
      float hemShadow = smoothstep(0.014, 0.042, distFromEdge)
        * (1.0 - smoothstep(0.042, 0.118, distFromEdge))
        * 0.15 * uDropWave;
      color += creamSheen * hemHighlight;
      color *= 1.0 - hemShadow;
    }

    // Gentle vignette for refined editorial depth
    vec2 vigUv = uv - 0.5;
    float vig = 1.0 - dot(vigUv, vigUv) * 0.15;
    color *= clamp(vig, 0.90, 1.0);

    gl_FragColor = vec4(color, curtainAlpha);
  }
`;

function createSimTarget(width, height) {
  return new THREE.WebGLRenderTarget(width, height, {
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
    colorSpace: THREE.NoColorSpace,
  });
}

export default function SilkCanvas({ discRef, isDropping = false, dropOrigin = null, onDropComplete, onFallback }) {
  const containerRef = useRef(null);
  const dropStateRef = useRef({ active: false, startTime: null, originX: 0.5, completed: false });
  const pulseRef = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const onDropCompleteRef = useRef(onDropComplete);
  onDropCompleteRef.current = onDropComplete;

  useEffect(() => {
    if (isDropping && !dropStateRef.current.active) {
      const originX = dropOrigin ? dropOrigin.x : 0.5;
      const originY = dropOrigin && typeof dropOrigin.y === 'number' ? dropOrigin.y : 0.5;
      dropStateRef.current.active = true;
      dropStateRef.current.startTime = performance.now();
      dropStateRef.current.originX = originX;
      dropStateRef.current.completed = false;
      // Launch a generous silk ripple outward from the exact click spot
      pulseRef.current = { x: originX, y: originY, strength: 1.35 };
    }
  }, [isDropping, dropOrigin]);

  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setSupported(false);
        if (onFallback) onFallback(true);
        return undefined;
      }

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setClearColor(0x000000, 0);
    } catch {
      setSupported(false);
      if (onFallback) onFallback(true);
      return undefined;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse), (hover: none)');

    const dpr = Math.min(window.devicePixelRatio || 1, coarsePointerQuery.matches ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeometry = new THREE.PlaneGeometry(2, 2);

    // Double-buffered wave-equation render targets (resolution tuned for desktop vs mobile)
    const simWidth = coarsePointerQuery.matches ? 112 : 168;
    const simHeight = coarsePointerQuery.matches ? 76 : 108;
    let readRT = createSimTarget(simWidth, simHeight);
    let writeRT = createSimTarget(simWidth, simHeight);

    const clearScene = new THREE.Scene();
    const clearMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: CLEAR_FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    });
    clearScene.add(new THREE.Mesh(quadGeometry, clearMat));

    // Initialize both wave buffers to exact 16-bit zero (128, 0, 128, 0)
    renderer.setRenderTarget(readRT);
    renderer.render(clearScene, orthoCamera);
    renderer.setRenderTarget(writeRT);
    renderer.render(clearScene, orthoCamera);
    renderer.setRenderTarget(null);

    const simUniforms = {
      uPrevState: { value: readRT.texture },
      uTexel: { value: new THREE.Vector2(1 / simWidth, 1 / simHeight) },
      uAspect: { value: window.innerWidth / Math.max(window.innerHeight, 1) },
      uCursor: { value: new THREE.Vector2(0.5, 0.5) },
      uPrevCursor: { value: new THREE.Vector2(0.5, 0.5) },
      uCursorVel: { value: new THREE.Vector2(0, 0) },
      uCursorEnergy: { value: 0 },
      uPulseStrength: { value: 0 },
      uPulsePos: { value: new THREE.Vector2(0.5, 0.5) },
      uDamping: { value: 0.974 },
      uTension: { value: 0.39 },
      uSpringReturn: { value: 0.994 },
      uDropWave: { value: 0 },
      uTime: { value: 0 },
    };

    const simScene = new THREE.Scene();
    const simMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: SIM_FRAGMENT_SHADER,
      uniforms: simUniforms,
      depthWrite: false,
      depthTest: false,
    });
    simScene.add(new THREE.Mesh(quadGeometry, simMat));

    const renderUniforms = {
      uSim: { value: readRT.texture },
      uSimSize: { value: new THREE.Vector2(simWidth, simHeight) },
      uSimTexel: { value: new THREE.Vector2(1 / simWidth, 1 / simHeight) },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uAutoDrift: { value: coarsePointerQuery.matches ? 1.0 : 0.72 },
      uReducedMotion: { value: reducedMotionQuery.matches ? 1.0 : 0.0 },
      uDiscCenter: { value: new THREE.Vector2(0.5, 0.52) },
      uDiscRadius: { value: 180 },
      uDropProgress: { value: 0 },
      uDropWave: { value: 0 },
      uDropOriginX: { value: 0.5 },
      uHoverGlow: { value: 0 },
      uCursor: { value: new THREE.Vector2(0.5, 0.5) },
    };

    const renderScene = new THREE.Scene();
    const renderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: RENDER_FRAGMENT_SHADER,
      uniforms: renderUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    renderScene.add(new THREE.Mesh(quadGeometry, renderMat));

    // Align the botanical centerpiece disc pixel-for-pixel with its layout anchor
    let lastW = 0;
    let lastH = 0;
    const syncDiscBounds = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w !== lastW || h !== lastH) {
        lastW = w;
        lastH = h;
        renderUniforms.uResolution.value.set(w, h);
        simUniforms.uAspect.value = w / Math.max(h, 1);
        renderer.setSize(w, h);
      }

      if (discRef?.current) {
        const rect = discRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const cx = (rect.left + rect.width * 0.5) / w;
          const cy = 1.0 - (rect.top + rect.height * 0.5) / h;
          renderUniforms.uDiscCenter.value.set(cx, cy);
          renderUniforms.uDiscRadius.value = Math.min(rect.width, rect.height) * 0.5;
          return;
        }
      }

      const fallbackDiameter = w >= 768 ? 440 : w >= 640 ? 384 : 288;
      renderUniforms.uDiscCenter.value.set(0.5, 0.52);
      renderUniforms.uDiscRadius.value = fallbackDiameter * 0.5;
    };

    syncDiscBounds();
    const resizeObserver = new ResizeObserver(syncDiscBounds);
    resizeObserver.observe(document.documentElement);
    window.addEventListener('resize', syncDiscBounds);

    // Soft spring state guiding the cursor brush smoothly over the GPU cloth
    const target = { x: 0.5, y: 0.5 };
    const brush = { x: 0.5, y: 0.5, prevX: 0.5, prevY: 0.5, vx: 0, vy: 0 };
    let cursorEnergy = 0;
    let hoverGlow = 0;
    let autoDrift = coarsePointerQuery.matches ? 1.0 : 0.72;
    let lastInteractionTime = performance.now() - 4000;
    let isPointerInside = false;

    const registerPointer = (clientX, clientY, isTouch = false) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      const nx = Math.max(0, Math.min(1, clientX / w));
      const ny = Math.max(0, Math.min(1, 1.0 - clientY / h));

      if (!isPointerInside) {
        brush.x = nx;
        brush.y = ny;
        brush.prevX = nx;
        brush.prevY = ny;
        brush.vx = 0;
        brush.vy = 0;
        target.x = nx;
        target.y = ny;
        isPointerInside = true;
      }

      const moved = Math.hypot(nx - target.x, ny - target.y);
      target.x = nx;
      target.y = ny;
      lastInteractionTime = performance.now();

      const boost = Math.min(1.0, moved * (isTouch ? 18 : 14) + 0.14);
      cursorEnergy = Math.min(1.0, Math.max(cursorEnergy, boost));
      hoverGlow = Math.min(1.0, Math.max(hoverGlow, 0.45 + boost * 0.55));
    };

    const handlePointerMove = (e) => {
      registerPointer(e.clientX, e.clientY, e.pointerType === 'touch');
    };

    const handlePointerDown = (e) => {
      registerPointer(e.clientX, e.clientY, e.pointerType === 'touch');
      pulseRef.current = { x: target.x, y: target.y, strength: 1.0 };
      cursorEnergy = 1.0;
      hoverGlow = 1.0;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        registerPointer(e.touches[0].clientX, e.touches[0].clientY, true);
      }
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
    };

    const handleMotionChange = (e) => {
      renderUniforms.uReducedMotion.value = e.matches ? 1.0 : 0.0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    // Fixed-timestep wave simulation loop (60Hz physics, silky smooth at 60/120/144Hz)
    const SIM_DT = 1 / 60;
    let simAccumulator = 0;
    let rafId = null;
    let prevTime = performance.now();
    const startTime = prevTime;

    const animate = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      const elapsed = (now - startTime) / 1000;
      const idleSeconds = (now - lastInteractionTime) / 1000;

      // Update silk curtain fall progress once clicked (1.85s graceful drape)
      let currentDropWave = 0;
      if (dropStateRef.current.active) {
        const dropDuration = 1850;
        const rawP = Math.min(1, (now - dropStateRef.current.startTime) / dropDuration);
        currentDropWave = Math.sin(rawP * Math.PI);

        renderUniforms.uDropProgress.value = rawP;
        renderUniforms.uDropWave.value = currentDropWave;
        renderUniforms.uDropOriginX.value = dropStateRef.current.originX;

        if (rawP >= 1 && !dropStateRef.current.completed) {
          dropStateRef.current.completed = true;
          renderer.setRenderTarget(null);
          renderer.render(renderScene, orthoCamera);
          if (onDropCompleteRef.current) onDropCompleteRef.current();
          return;
        }
      }

      // Advance fixed-step GPU wave-equation simulation (max 2 sub-steps per frame)
      if (renderUniforms.uReducedMotion.value < 0.5) {
        simAccumulator += dt;
        let subSteps = 0;
        while (simAccumulator >= SIM_DT && subSteps < 2) {
          simAccumulator -= SIM_DT;
          subSteps += 1;

          // Soft damped spring pulls brush smoothly toward pointer
          brush.prevX = brush.x;
          brush.prevY = brush.y;
          const ax = (target.x - brush.x) * 32.0 - brush.vx * 7.6;
          const ay = (target.y - brush.y) * 32.0 - brush.vy * 7.6;
          brush.vx += ax * SIM_DT;
          brush.vy += ay * SIM_DT;
          brush.x += brush.vx * SIM_DT;
          brush.y += brush.vy * SIM_DT;

          const speed = Math.hypot(brush.vx, brush.vy);
          const effectiveEnergy = Math.min(1.0, Math.max(cursorEnergy * 0.9, speed * 2.4));

          simUniforms.uPrevState.value = readRT.texture;
          simUniforms.uCursor.value.set(brush.x, brush.y);
          simUniforms.uPrevCursor.value.set(brush.prevX, brush.prevY);
          simUniforms.uCursorVel.value.set(brush.vx, brush.vy);
          simUniforms.uCursorEnergy.value = effectiveEnergy;
          simUniforms.uPulsePos.value.set(pulseRef.current.x, pulseRef.current.y);
          simUniforms.uPulseStrength.value = pulseRef.current.strength;
          simUniforms.uDropWave.value = currentDropWave;
          simUniforms.uTime.value = elapsed;

          renderer.setRenderTarget(writeRT);
          renderer.render(simScene, orthoCamera);

          // Swap ping-pong buffers
          const tmp = readRT;
          readRT = writeRT;
          writeRT = tmp;

          // Smoothly decay one-shot pulse impulse
          pulseRef.current.strength *= 0.68;
          if (pulseRef.current.strength < 0.004) pulseRef.current.strength = 0;
        }
      }

      // Exponential momentum loss when cursor rests
      cursorEnergy *= Math.exp(-dt * (idleSeconds > 0.2 ? 2.1 : 0.45));
      hoverGlow *= Math.exp(-dt * (idleSeconds > 0.5 ? 1.1 : 0.25));

      // Gentle autonomous drift on phones or after desktop cursor pauses
      const targetDrift =
        coarsePointerQuery.matches && idleSeconds > 0.8
          ? 1.0
          : idleSeconds > 1.8
            ? 0.95
            : 0.36;
      autoDrift += (targetDrift - autoDrift) * (1.0 - Math.exp(-dt * 1.1));

      if (elapsed < 1.35) {
        syncDiscBounds();
      }

      renderUniforms.uSim.value = readRT.texture;
      renderUniforms.uTime.value = elapsed;
      renderUniforms.uAutoDrift.value = autoDrift;
      renderUniforms.uHoverGlow.value = hoverGlow;
      renderUniforms.uCursor.value.set(brush.x, brush.y);

      renderer.setRenderTarget(null);
      renderer.render(renderScene, orthoCamera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncDiscBounds);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      readRT.dispose();
      writeRT.dispose();
      clearMat.dispose();
      simMat.dispose();
      renderMat.dispose();
      quadGeometry.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [discRef, onFallback]);

  if (!supported) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
    />
  );
}
