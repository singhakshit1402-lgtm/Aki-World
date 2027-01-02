'use client';

import React, { useEffect, useRef } from 'react';
import type { SkyThemeVariant } from '@/components/CinematicSkyBackground';

interface LaptopAuroraBackgroundProps {
  active: boolean;
  themeVariant: SkyThemeVariant;
}

const THEME_ACCENTS: Record<
  SkyThemeVariant,
  { primary: [number, number, number]; secondary: [number, number, number]; rim: [number, number, number] }
> = {
  death_note: {
    primary: [0.95, 0.16, 0.34],   // crimson obsidian caustic
    secondary: [0.45, 0.32, 0.98], // deep violet-indigo rift
    rim: [0.78, 0.92, 1.0],        // diamond silver edge
  },
  sakura_pink: {
    primary: [0.98, 0.42, 0.72],
    secondary: [0.58, 0.36, 0.98],
    rim: [1.0, 0.90, 0.96],
  },
  l_sapphire: {
    primary: [0.14, 0.76, 1.0],
    secondary: [0.36, 0.34, 0.98],
    rim: [0.86, 0.96, 1.0],
  },
  kira_gold: {
    primary: [1.0, 0.74, 0.22],
    secondary: [0.92, 0.34, 0.28],
    rim: [1.0, 0.95, 0.80],
  },
  neon_emerald: {
    primary: [0.10, 0.95, 0.68],
    secondary: [0.14, 0.62, 0.98],
    rim: [0.84, 1.0, 0.95],
  },
};

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Procedural Black Celestial Cosmic Zone — seamless forward flight through a non-Euclidean
// obsidian singularity corridor, razor-thin Einstein lensing rings, inverted dark-matter ribbons,
// broken rotating monolith halos, and JWST-sharp hyperbolic warp starstreams. 0 KB CDN assets.
const FRAG_SRC = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uPrimary;
uniform vec3 uSecondary;
uniform vec3 uRim;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += amp * noise(p);
    p = m * p * 2.03 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

// Crisp JWST-sharp pinpoint starfield drifting radially outward from the singularity
vec3 sharpStarLayer(vec2 p, float t, float cells, float speed, vec3 tint) {
  float r = length(p);
  vec2 dir = p / max(r, 0.0001);
  vec3 col = vec3(0.0);
  for (int layer = 0; layer < 2; layer++) {
    float fl = float(layer);
    float z = fract(t * speed + fl * 0.5);
    float scale = mix(cells * 1.9, cells * 0.28, z);
    vec2 uv = p * scale + vec2(fl * 19.3, fl * 7.1);
    vec2 id = floor(uv);
    vec2 f = fract(uv) - 0.5;
    float rnd = hash21(id + fl * 37.0);
    if (rnd > 0.84) {
      vec2 jitter = (vec2(hash21(id + 13.7), hash21(id + 41.3)) - 0.5) * 0.68;
      vec2 dVec = f - jitter;
      float d = length(dVec);
      float twinkle = 0.55 + 0.45 * sin(t * 2.8 + rnd * 52.0);
      float fade = smoothstep(0.0, 0.18, z) * (1.0 - smoothstep(0.75, 1.0, z));
      float core = exp(-d * 48.0);
      // subtle diffraction spike cross on brightest stars
      float spike = (exp(-abs(dVec.x) * 90.0 - abs(dVec.y) * 9.0) + exp(-abs(dVec.y) * 90.0 - abs(dVec.x) * 9.0)) * step(0.955, rnd) * 0.55;
      float radialStreak = exp(-abs(dot(dVec, vec2(-dir.y, dir.x))) * 95.0 - abs(dot(dVec, dir)) * 18.0) * 0.22 * z;
      col += mix(tint, vec3(1.0), 0.72) * (core + spike + radialStreak) * twinkle * fade * smoothstep(0.11, 0.34, r);
    }
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes.xy) / min(uRes.x, uRes.y);
  float t = uTime;

  // Gentle mouse-steered banking into the cosmic corridor
  vec2 drift = vec2(sin(t * 0.14) * 0.055, cos(t * 0.11) * 0.032) + uMouse * vec2(0.14, 0.09);
  vec2 p = uv - drift;

  // Non-Euclidean gravitational lensing bend near the obsidian singularity
  float r = length(p);
  float lens = 1.0 + 0.058 / (r * r + 0.052);
  vec2 lp = p * lens;
  float angle = atan(lp.y, lp.x + 1e-5);
  vec2 unitDir = lp / max(length(lp), 1e-4);

  // Absolute-zero deep-obsidian cosmic void base
  vec3 col = vec3(0.005, 0.005, 0.012);

  // 1. 100% SEAMLESS NON-EUCLIDEAN CORRIDOR (Cartesian polar-free coords => ZERO seam!)
  float z = 1.0 / (r + 0.11);
  float fly = t * 0.42;
  vec2 swirlDir = rot(z * 0.38 - fly * 0.22) * unitDir;
  vec2 seamlessUvA = swirlDir * (1.85 + 0.32 * sin(z * 0.45 - fly)) + vec2(cos(fly * 0.21), sin(fly * 0.17)) * 0.85;
  vec2 seamlessUvB = rot(-z * 0.28 + fly * 0.14) * unitDir * (2.6 + z * 0.28) - vec2(0.0, fly * 0.48);

  float silkA = fbm(seamlessUvA * 1.45 + vec2(0.0, z * 0.22 - fly * 0.42));
  float silkB = fbm(seamlessUvB * 1.55 + vec2(silkA * 1.65, -fly * 0.58));
  float caustic = pow(max(0.0, 1.0 - abs(silkB * 2.0 - 1.0)), 6.2);
  float veil = pow(max(0.0, silkA), 2.8);

  float corridorMask = smoothstep(0.14, 0.62, r) * exp(-max(0.0, r - 0.52) * 0.58);
  vec3 flowTint = mix(uSecondary, uPrimary, 0.5 + 0.5 * sin(swirlDir.x * 2.4 - z * 0.5 + t * 0.28));
  vec3 mercuryTint = mix(flowTint, uRim, smoothstep(0.45, 0.94, caustic));
  col += mercuryTint * caustic * corridorMask * 0.62;
  col += mix(uSecondary, uPrimary, 0.35 + 0.35 * swirlDir.y) * veil * corridorMask * 0.17;

  // 2. INVERTED CELESTIAL RIFT FILAMENTS (ethereal twisting arcs orbiting the void)
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    vec2 rp = rot(t * (k == 0 ? 0.16 : -0.11) + fk * 2.1) * p;
    float wave = 0.27 + 0.14 * fk + 0.055 * sin(atan(rp.y, rp.x + 1e-5) * 3.0 + t * 0.55 - fk * 1.8);
    float arcD = abs(length(rp) - wave);
    float filament = exp(-arcD * 130.0) * (0.45 + 0.55 * sin(atan(rp.y, rp.x + 1e-5) * 2.0 + t * 0.7));
    float filamentGlow = exp(-arcD * 28.0) * 0.16;
    vec3 arcCol = k == 0 ? mix(uPrimary, uRim, 0.45) : mix(uSecondary, uRim, 0.5);
    col += arcCol * (filament * 0.46 + filamentGlow) * smoothstep(0.13, 0.22, r);
  }

  // 3. SHATTERED SACRED-GEOMETRY MONOLITH HALO GATES flying past camera
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float cycle = fract(t * 0.14 + fi * 0.25);
    float gateR = mix(0.08, 1.52, pow(cycle, 2.2));
    float fade = smoothstep(0.0, 0.14, cycle) * (1.0 - smoothstep(0.68, 1.0, cycle));
    vec2 gp = rot(t * (0.075 + fi * 0.03) * (mod(fi, 2.0) == 0.0 ? 1.0 : -1.0) + fi * 1.5) * p;
    float ga = atan(gp.y, gp.x + 1e-5);
    float gr = length(gp);
    float seg = smoothstep(0.32, 0.44, abs(sin(ga * (3.0 + fi * 0.0) + fi * 0.9)));
    float razor = exp(-abs(gr - gateR) * 220.0) * seg * fade;
    float tick = exp(-abs(gr - gateR * 1.018) * 160.0) * smoothstep(0.92, 0.98, abs(cos(ga * 12.0 + fi))) * fade * 0.65;
    vec3 gateCol = mix(uRim, mod(fi, 2.0) == 0.0 ? uPrimary : uSecondary, 0.48);
    col += gateCol * (razor * 0.72 + tick);
  }

  // 4. HYPERSPACE WARP STREAMERS (ultra-fine radial black-diamond light threads)
  float rayCount = 46.0;
  float angNorm = (angle + 3.14159265) / 6.2831853;
  float rayId = floor(angNorm * rayCount);
  float rayRnd = hash21(vec2(rayId, 7.13));
  float rayAngle = fract(angNorm * rayCount) - 0.5;
  float streakTravel = fract(rayRnd * 9.0 + t * (0.24 + rayRnd * 0.32));
  float streakPos = mix(0.14, 1.6, pow(streakTravel, 1.85));
  float streakLen = 0.045 + rayRnd * 0.13;
  float streakProfile = smoothstep(streakLen, 0.0, abs(r - streakPos)) * exp(-abs(rayAngle) * 34.0);
  float streakFade = smoothstep(0.12, 0.25, streakPos) * (1.0 - smoothstep(1.05, 1.6, streakPos));
  vec3 streakCol = mix(uRim, mix(uPrimary, uSecondary, rayRnd), 0.38);
  col += streakCol * streakProfile * streakFade * 0.55;

  // 5. JWST-SHARP PARALLAX MICRO-STARFIELDS
  col += sharpStarLayer(p, t, 14.0, 0.22, uRim) * 0.85;
  col += sharpStarLayer(rot(0.45) * p, t + 2.3, 24.0, 0.14, mix(uPrimary, uRim, 0.65)) * 0.65;

  // 6. ECLIPSED BLACK CELESTIAL SINGULARITY (Event Horizon + Tilted Relativistic Disk)
  float horizonR = 0.118 + 0.006 * sin(t * 0.85);
  vec2 ap = rot(0.24 + sin(t * 0.16) * 0.045) * p;
  float diskDist = length(vec2(ap.x * 0.58, ap.y * 4.8));
  float diskAngle = atan(ap.y * 4.8, ap.x * 0.58 + 1e-5);
  vec2 diskCart = vec2(cos(diskAngle), sin(diskAngle)) * 2.2;
  float diskSwirl = fbm(diskCart + vec2(diskDist * 6.5 - t * 0.65, t * 0.35));
  float diskGlow = exp(-abs(diskDist - 0.165) * 34.0) * (0.55 + 0.95 * diskSwirl);
  float diskCore = exp(-abs(diskDist - 0.162) * 95.0) * (0.65 + 0.6 * diskSwirl);
  float horizonOcclusion = smoothstep(horizonR * 0.96, horizonR * 1.15, r);
  float frontHalf = smoothstep(-0.025, 0.025, ap.y);
  vec3 diskCol = mix(uPrimary, uRim, 0.5 + 0.35 * sin(t * 0.55 + ap.x * 7.0));
  col += diskCol * (diskGlow * 0.58 + diskCore * 0.65) * (0.38 + 0.62 * frontHalf + horizonOcclusion * 0.42);

  // Subtle polar lensing arch (light bent over the top/bottom of the shadow)
  float polarArch = exp(-abs(r - (horizonR + 0.026)) * 55.0) * pow(max(0.0, abs(ap.y) / max(r, 0.001)), 1.6);
  col += mix(uSecondary, uRim, 0.55) * polarArch * 0.34;

  // Razor-thin prismatic Einstein photon ring (chromatic dispersion)
  float ringR = exp(-abs(r - (horizonR + 0.0055)) * 230.0);
  float ringG = exp(-abs(r - (horizonR + 0.0022)) * 260.0);
  float ringB = exp(-abs(r - (horizonR - 0.0012)) * 230.0);
  float shimmer = 0.78 + 0.22 * sin(angle * 3.0 - t * 1.5);
  col += vec3(
    ringR * mix(uRim.r, uPrimary.r, 0.55),
    ringG * mix(uRim.g, 0.98, 0.6),
    ringB * mix(uRim.b, uSecondary.b, 0.55)
  ) * shimmer * 1.38;

  // Absolute-zero pitch-black singularity core
  float coreMask = smoothstep(horizonR + 0.002, horizonR - 0.012, r);
  col = mix(col, vec3(0.001, 0.001, 0.003), coreMask);

  // Subtle outward gravitational pulse ripple
  float pulse = fract(t * 0.085);
  float pulseR = mix(horizonR, 1.48, pulse);
  float pulseWave = exp(-abs(r - pulseR) * 68.0) * (1.0 - pulse) * smoothstep(0.0, 0.08, pulse);
  col += mix(uSecondary, uRim, 0.45) * pulseWave * 0.16;

  // Outer vignette keeping UI cards crystal clear
  float vig = 1.0 - smoothstep(0.55, 1.58, length(uv * vec2(0.84, 1.0)));
  col *= (0.74 + 0.36 * vig);

  // Filmic tone curve + micro-dithering (zero banding in deep obsidian blacks)
  col = col / (col + vec3(0.86));
  col = pow(max(col, vec3(0.0)), vec3(0.95));
  col += (hash21(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.008;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export default function LaptopAuroraBackground({ active, themeVariant }: LaptopAuroraBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(themeVariant);
  themeRef.current = themeVariant;

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Desktop-only (hidden on <768px) — skip GPU setup entirely on mobile
    if (window.innerWidth < 768) return;

    let rafId = 0;
    let disposed = false;
    let mouseTargetX = 0;
    let mouseTargetY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const onMove = (e: MouseEvent) => {
      mouseTargetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseTargetY = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'default',
      preserveDrawingBuffer: false,
    });

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      const prog = vs && fs ? gl.createProgram() : null;
      if (prog && vs && fs) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
      }

      if (prog && gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const locPos = gl.getAttribLocation(prog, 'aPos');
        gl.enableVertexAttribArray(locPos);
        gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

        const uRes = gl.getUniformLocation(prog, 'uRes');
        const uTime = gl.getUniformLocation(prog, 'uTime');
        const uMouse = gl.getUniformLocation(prog, 'uMouse');
        const uPrimary = gl.getUniformLocation(prog, 'uPrimary');
        const uSecondary = gl.getUniformLocation(prog, 'uSecondary');
        const uRim = gl.getUniformLocation(prog, 'uRim');

        const resize = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
          canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
          gl.viewport(0, 0, canvas.width, canvas.height);
        };
        resize();
        window.addEventListener('resize', resize);

        const t0 = performance.now();
        const render = (now: number) => {
          if (disposed) return;
          if (!document.hidden) {
            mouseX += (mouseTargetX - mouseX) * 0.045;
            mouseY += (mouseTargetY - mouseY) * 0.045;
            const pal = THEME_ACCENTS[themeRef.current] || THEME_ACCENTS.death_note;
            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform1f(uTime, (now - t0) * 0.001);
            gl.uniform2f(uMouse, mouseX, mouseY);
            gl.uniform3f(uPrimary, pal.primary[0], pal.primary[1], pal.primary[2]);
            gl.uniform3f(uSecondary, pal.secondary[0], pal.secondary[1], pal.secondary[2]);
            gl.uniform3f(uRim, pal.rim[0], pal.rim[1], pal.rim[2]);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }
          rafId = window.requestAnimationFrame(render);
        };
        rafId = window.requestAnimationFrame(render);

        return () => {
          disposed = true;
          window.cancelAnimationFrame(rafId);
          window.removeEventListener('resize', resize);
          window.removeEventListener('mousemove', onMove);
          if (buf) gl.deleteBuffer(buf);
          gl.deleteProgram(prog);
          if (vs) gl.deleteShader(vs);
          if (fs) gl.deleteShader(fs);
        };
      }
    }

    // Crisp Canvas 2D fallback (if WebGL context unavailable)
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      window.removeEventListener('mousemove', onMove);
      return;
    }
    const resize2d = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize2d();
    window.addEventListener('resize', resize2d);
    const stars = Array.from({ length: 140 }, (_, i) => ({
      a: (i * 2.39996) % (Math.PI * 2),
      z: (i + 1) / 140,
    }));
    const tStart = performance.now();
    const render2d = (now: number) => {
      if (disposed) return;
      if (!document.hidden) {
        const t = (now - tStart) * 0.001;
        const w = canvas.width;
        const h = canvas.height;
        const cx = w * 0.5;
        const cy = h * 0.5;
        ctx.fillStyle = '#03020a';
        ctx.fillRect(0, 0, w, h);
        const pal = THEME_ACCENTS[themeRef.current] || THEME_ACCENTS.death_note;
        const pr = `rgba(${Math.round(pal.primary[0] * 255)},${Math.round(pal.primary[1] * 255)},${Math.round(pal.primary[2] * 255)},`;
        for (const s of stars) {
          const z = ((s.z - t * 0.25) % 1 + 1) % 1;
          const r = (1 - z) * Math.max(w, h) * 0.72;
          const x = cx + Math.cos(s.a + t * 0.06) * r;
          const y = cy + Math.sin(s.a + t * 0.06) * r;
          ctx.fillStyle = `rgba(235,245,255,${(1 - z) * 0.9})`;
          ctx.fillRect(x, y, 1.5 + (1 - z) * 2, 1.5 + (1 - z) * 2);
        }
        const holeR = Math.min(w, h) * 0.11;
        const ring = ctx.createRadialGradient(cx, cy, holeR * 0.85, cx, cy, holeR * 1.45);
        ring.addColorStop(0, '#000000');
        ring.addColorStop(0.5, `${pr}0.85)`);
        ring.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ring;
        ctx.beginPath();
        ctx.arc(cx, cy, holeR * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(cx, cy, holeR * 0.92, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(render2d);
    };
    rafId = window.requestAnimationFrame(render2d);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize2d);
      window.removeEventListener('mousemove', onMove);
    };
  }, [active]);

  return (
    <div
      aria-hidden="true"
      data-testid="laptop-aurora-bg"
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden hidden md:block transition-opacity duration-700 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ background: '#020206' }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.38) 100%)',
        }}
      />
    </div>
  );
}
