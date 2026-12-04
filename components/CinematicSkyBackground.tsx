'use client';

import React, { useEffect, useRef, useState } from 'react';

export type SkyThemeVariant = 'death_note' | 'sakura_pink' | 'l_sapphire' | 'kira_gold';

export interface CelestialTimeInfo {
  hours: number;
  formattedTime: string;
  phaseLabel: string;
  phaseIcon: string;
  moonPhaseName: string;
  moonIlluminationPct: number;
  isDay: boolean;
  isLive: boolean;
}

const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0);
const SYNODIC_MONTH_MS = 29.53058867 * 86400 * 1000;

export function getRealLunarPhase(date: Date = new Date()): {
  phase: number;
  illuminationPct: number;
  name: string;
} {
  const diff = date.getTime() - KNOWN_NEW_MOON_UTC;
  const wrapped = ((diff % SYNODIC_MONTH_MS) + SYNODIC_MONTH_MS) % SYNODIC_MONTH_MS;
  const phase = wrapped / SYNODIC_MONTH_MS;
  const illuminationPct = Math.round(((1 - Math.cos(phase * Math.PI * 2)) / 2) * 100);

  let name = 'Full Moon';
  if (phase < 0.03 || phase >= 0.97) name = 'New Moon';
  else if (phase < 0.22) name = 'Waxing Crescent';
  else if (phase < 0.28) name = 'First Quarter';
  else if (phase < 0.47) name = 'Waxing Gibbous';
  else if (phase < 0.53) name = 'Full Moon';
  else if (phase < 0.72) name = 'Waning Gibbous';
  else if (phase < 0.78) name = 'Last Quarter';
  else name = 'Waning Crescent';

  return { phase, illuminationPct, name };
}

export function getCelestialTimeInfo(overrideHour: number | null, now: Date = new Date()): CelestialTimeInfo {
  const isLive = overrideHour === null;
  const hours = isLive
    ? now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600 + now.getMilliseconds() / 3600000
    : ((overrideHour % 24) + 24) % 24;

  const hh = Math.floor(hours);
  const mm = Math.floor((hours - hh) * 60);
  const formattedTime = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

  let phaseLabel = 'Shinigami Night';
  let phaseIcon = '🌕';
  if (hours >= 5.0 && hours < 6.75) {
    phaseLabel = 'Crimson Dawn';
    phaseIcon = '🌅';
  } else if (hours >= 6.75 && hours < 11.0) {
    phaseLabel = 'Morning Drift';
    phaseIcon = '🌤️';
  } else if (hours >= 11.0 && hours < 16.25) {
    phaseLabel = 'Daylight Horizon';
    phaseIcon = '☀️';
  } else if (hours >= 16.25 && hours < 18.6) {
    phaseLabel = 'Blood Dusk';
    phaseIcon = '🌇';
  } else if (hours >= 18.6 && hours < 20.0) {
    phaseLabel = 'Shinigami Twilight';
    phaseIcon = '🌆';
  } else {
    phaseLabel = 'Death Note Night';
    phaseIcon = '🌙';
  }

  const lunar = getRealLunarPhase(now);
  return {
    hours,
    formattedTime,
    phaseLabel,
    phaseIcon,
    moonPhaseName: lunar.name,
    moonIlluminationPct: lunar.illuminationPct,
    isDay: hours >= 5.75 && hours <= 18.25,
    isLive,
  };
}

function computeCelestialVectors(hours: number, lunarPhase: number) {
  const solarAngle = ((hours - 6.0) / 24.0) * Math.PI * 2.0;
  const sunRawX = Math.cos(solarAngle) * 0.56;
  const sunRawY = Math.sin(solarAngle) * 0.36 + 0.04;
  const sunRawZ = 0.88;
  const sunLen = Math.hypot(sunRawX, sunRawY, sunRawZ) || 1.0;
  const sunDir: [number, number, number] = [sunRawX / sunLen, sunRawY / sunLen, sunRawZ / sunLen];

  // Center-right moon framing for corridor travel aesthetic
  const phaseDrift = (lunarPhase - 0.5) * 0.25 + 0.16;
  const moonAngle = solarAngle + Math.PI + phaseDrift;
  const moonRawX = Math.cos(moonAngle) * 0.35 + 0.12;
  const moonRawY = Math.max(0.14, Math.abs(Math.sin(moonAngle)) * 0.24 + 0.14);
  const moonRawZ = 0.90;
  const moonLen = Math.hypot(moonRawX, moonRawY, moonRawZ) || 1.0;
  const moonDir: [number, number, number] = [moonRawX / moonLen, moonRawY / moonLen, moonRawZ / moonLen];

  return { sunDir, moonDir };
}

function getThemeRgb(variant: SkyThemeVariant, isBoss: boolean): [number, number, number] {
  if (isBoss || variant === 'death_note') return [0.92, 0.16, 0.24]; // Shinigami Crimson
  if (variant === 'sakura_pink') return [0.96, 0.40, 0.68]; // Sakura Rose Pink + Death Note
  if (variant === 'l_sapphire') return [0.22, 0.74, 0.98]; // L Cyan / Sapphire
  return [0.96, 0.68, 0.22]; // Kira Amber Gold
}

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_sunDir;
uniform vec3 u_moonDir;
uniform float u_moonPhase;
uniform float u_isBoss;
uniform float u_horizonShift;
uniform vec3 u_accentCol;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float noise3D(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

float fbmClouds(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise2D(p);
    p = rot * p * 2.02 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

float starLayer(vec3 dir, float scale, float density) {
  vec3 p = dir * scale;
  vec3 id = floor(p);
  vec3 f = fract(p) - 0.5;
  vec3 rnd = hash33(id);
  vec3 offset = (rnd - 0.5) * 0.6;
  float d = length(f - offset);
  float size = mix(0.018, 0.085, pow(rnd.x, 3.2));
  float star = smoothstep(size, 0.0, d);
  float twinkle = 0.65 + 0.35 * sin(u_time * (2.0 + rnd.y * 4.2) + rnd.z * 6.2831);
  float mask = step(1.0 - density, rnd.z);
  return star * twinkle * mask;
}

vec3 getAtmosphereBase(vec3 rd, float dayW, float twilightW, float nightW) {
  float h = clamp(rd.y, 0.0, 1.0);
  float horizonCurve = pow(1.0 - h, 3.0);

  // Death Note Nocturnal Sky infused softly with user theme accent
  vec3 nightZenith = vec3(0.012, 0.008, 0.024) + u_accentCol * 0.025;
  vec3 nightHorizon = vec3(0.045, 0.022, 0.052) + u_accentCol * 0.14;
  vec3 nightCol = mix(nightZenith, nightHorizon, horizonCurve);

  vec3 twZenith = vec3(0.04, 0.018, 0.08);
  vec3 twHoriz = mix(vec3(0.75, 0.24, 0.16), u_accentCol * 0.92, 0.48);
  vec3 twCol = mix(twZenith, twHoriz, pow(1.0 - h, 3.2));

  // Death Note moody overcast cobalt (keeps Moon & Shinigami eclipse visible even at midday)
  vec3 dayZenith = vec3(0.018, 0.042, 0.115) + u_accentCol * 0.045;
  vec3 dayHoriz = vec3(0.11, 0.19, 0.30) + u_accentCol * 0.16;
  vec3 dayCol = mix(dayZenith, dayHoriz, pow(1.0 - h, 2.4));

  float weightSum = max(dayW + twilightW + nightW, 0.001);
  vec3 col = (dayCol * dayW + twCol * twilightW + nightCol * nightW) / weightSum;

  float moonDot = max(dot(rd, u_moonDir), 0.0);
  col += u_accentCol * pow(moonDot, 6.0) * 0.38 * max(nightW, 0.65);
  return col;
}

vec3 renderSkyAndCelestial(vec3 rd, float dayW, float twilightW, float nightW, float travelZ, bool isReflection) {
  vec3 col = getAtmosphereBase(rd, dayW, twilightW, nightW);

  // Stars & Death Note Nebula Ribbon (tilting forward slightly over time)
  float starVis = clamp(nightW + twilightW * 0.45, 0.0, 1.0) * smoothstep(-0.02, 0.18, rd.y);
  if (starVis > 0.01) {
    float pitchTilt = u_time * 0.012;
    float cs = cos(pitchTilt);
    float sn = sin(pitchTilt);
    vec3 starRd = vec3(rd.x, rd.y * cs - rd.z * sn, rd.y * sn + rd.z * cs);
    float s1 = starLayer(starRd, 82.0, 0.11);
    float s2 = starLayer(starRd + vec3(1.4, 2.7, 3.2), 140.0, 0.16);
    vec3 sCol = mix(vec3(0.88, 0.93, 1.0), u_accentCol * 1.2 + vec3(0.3), 0.32);
    col += (s1 * 1.35 * sCol + s2 * 0.62) * starVis;

    // Shinigami Aurora Mist sweeping overhead along Z
    float aurH = smoothstep(0.08, 0.36, rd.y) * smoothstep(0.75, 0.30, rd.y);
    if (aurH > 0.01) {
      vec2 aUV = vec2(rd.x * 2.6, 1.0 / (rd.y + 0.12) + travelZ * 0.12);
      float wv = noise2D(aUV) * 0.6 + noise2D(aUV * 2.1 - vec2(0.0, travelZ * 0.08)) * 0.4;
      float curtain = smoothstep(0.48, 0.80, wv);
      col += mix(u_accentCol * 0.85, vec3(0.78, 0.12, 0.24), 0.5) * curtain * aurH * 0.42 * nightW;
    }
  }

  // Death Note Blood/Accent Shaded Moon with Crater Detail & Shinigami Eclipse Ring
  vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), u_moonDir + vec3(0.0001, 0.0, 0.0)));
  vec3 mUp = cross(u_moonDir, mRight);
  float moonR = 0.062;
  vec2 mLoc = vec2(dot(rd, mRight), dot(rd, mUp)) / moonR;
  float mDist = length(mLoc);
  float mDot = max(dot(rd, u_moonDir), 0.0);

    // Subtle Shinigami Ritual Halo ring around Moon
  if (!isReflection) {
    float ringDist = abs(mDist - 1.55);
    float haloRing = smoothstep(0.045, 0.0, ringDist);
    float runePulse = 0.55 + 0.45 * sin(atan(mLoc.y, mLoc.x) * 12.0 + u_time * 1.2);
    col += u_accentCol * haloRing * (0.34 + 0.34 * runePulse) * max(nightW, 0.65);
  }

  col += u_accentCol * pow(mDot, 75.0) * 0.62 * max(nightW, 0.62);

  if (mDist < 1.0 && dot(rd, u_moonDir) > 0.0) {
    float z = sqrt(max(0.0, 1.0 - mDist * mDist));
    vec3 mNorm = normalize(vec3(mLoc.x, mLoc.y, z));
    vec3 surf = mNorm * 2.8;
    float maria = noise3D(surf) * 0.65 + noise3D(surf * 2.2) * 0.35;
    float craters = noise3D(surf * 6.5);
    vec3 albedo = mix(vec3(0.45, 0.38, 0.44), vec3(0.96, 0.90, 0.92), smoothstep(0.35, 0.68, maria));
    albedo *= mix(0.82, 1.15, craters);
    float phaseA = u_moonPhase * 6.2831853;
    vec3 lDir = normalize(vec3(-sin(phaseA), 0.18, -cos(phaseA)));
    float diff = mix(0.18, 1.22, smoothstep(-0.08, 0.25, dot(mNorm, lDir)));
    vec3 tint = mix(vec3(1.0, 0.85, 0.85), vec3(0.55) + u_accentCol * 0.85, 0.48);
    vec3 moonCol = albedo * diff * tint * 1.45;
    float aa = smoothstep(1.0, 0.955, mDist);
    col = mix(col, moonCol, aa);
  }

  // Forward-Travelling Perspective Cloudscape (gliding toward camera!)
  if (rd.y > 0.008) {
    float cDist = 1.0 / (rd.y + 0.07);
    vec2 cloudUV = vec2(rd.x * cDist * 0.55, cDist * 0.65 + travelZ * 0.26);
    float dBase = fbmClouds(cloudUV);
    float cloudDensity = smoothstep(0.46, 0.85, dBase);
    if (cloudDensity > 0.005) {
      float shadowStep = fbmClouds(cloudUV + vec2(0.04, 0.12));
      float lightDiff = clamp((dBase - shadowStep) * 3.5 + 0.5, 0.0, 1.0);
      vec3 cDark = vec3(0.02, 0.015, 0.035) + u_accentCol * 0.03;
      vec3 cLit = mix(vec3(0.22, 0.16, 0.26), u_accentCol * 0.78 + vec3(0.22), 0.55);
      if (dayW > 0.3) {
        cDark = mix(cDark, vec3(0.22, 0.28, 0.40), dayW * 0.65);
        cLit = mix(cLit, vec3(0.88, 0.90, 0.96), dayW * 0.65);
      }
      vec3 cloudCol = mix(cDark, cLit, lightDiff);
      float horizFade = smoothstep(0.008, 0.14, rd.y);
      col = mix(col, cloudCol, cloudDensity * 0.78 * horizFade);
    }
  }

  return col;
}

// Forward-Gliding 3D Flanking Monoliths / Torii-style Death Note Corridor Walls
// Advances toward viewer along -Z at real forward speed!
vec3 applyForwardCorridorWalls(vec3 baseCol, vec3 rd, float travelZ, bool isReflection) {
  vec3 col = baseCol;
  // Side canyon ridges flanking left (rd.x < 0) and right (rd.x > 0), moving steadily in Z
  if (abs(rd.x) > 0.045) {
    float wallT = 2.6 / abs(rd.x);
    float worldZ = rd.z * wallT + travelZ * 4.5;
    float wallY = rd.y * wallT;

    // Canyon silhouette + Death Note obsidian spires/monoliths passing every 6.5 units
    float ridgeNoise = noise2D(vec2(worldZ * 0.18, sign(rd.x) * 4.7));
    float ridgeH = -0.05 + ridgeNoise * 0.42;

    float cellZ = mod(worldZ, 6.5);
    float pillarMask = smoothstep(0.65, 0.35, abs(cellZ - 3.25));
    float pillarH = mix(ridgeH, 0.78 + 0.25 * hash12(vec2(floor(worldZ / 6.5), sign(rd.x))), pillarMask);

    if (wallY < pillarH && wallY >= -1.0) {
      float depthFog = exp(-wallT * 0.075);
      vec3 obsidianWall = mix(vec3(0.015, 0.012, 0.025), vec3(0.006, 0.005, 0.010), pillarMask);

      // Glowing Death Note / Rose Shinigami vertical rune strip on passing monoliths
      if (!isReflection && pillarMask > 0.45 && wallY > 0.02 && wallY < 0.68) {
        float stripe = smoothstep(0.14, 0.0, abs(cellZ - 3.25));
        float pulse = 0.6 + 0.4 * sin(worldZ * 0.6 - u_time * 3.0);
        obsidianWall += u_accentCol * stripe * pulse * 0.85 * depthFog;
      }

      // Rim glow facing central moon corridor
      float rim = smoothstep(pillarH, pillarH - 0.08, wallY);
      obsidianWall += u_accentCol * (1.0 - rim) * 0.38 * depthFog;

      vec3 fogCol = vec3(0.04, 0.025, 0.055) + u_accentCol * 0.12;
      col = mix(fogCol, obsidianWall, clamp(depthFog, 0.0, 1.0));
    }
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float travelZ = u_time * 1.45;

  // Dynamic forward-glide camera rig (gentle stride + mouse look)
  float yaw = u_mouse.x * 0.22 + sin(u_time * 0.35) * 0.022;
  float pitch = u_horizonShift - u_mouse.y * 0.10 + sin(u_time * 1.55) * 0.004;

  vec3 camFwd = normalize(vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)));
  vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), camFwd));
  vec3 camUp = cross(camFwd, camRight);
  vec3 rd = normalize(camFwd + uv.x * camRight * 1.05 + uv.y * camUp * 1.05);

  float dayW = smoothstep(-0.04, 0.24, u_sunDir.y);
  float twilightW = exp(-pow((u_sunDir.y - 0.035) / 0.125, 2.0)) * 1.1;
  float nightW = smoothstep(0.08, -0.14, u_sunDir.y);

  vec3 col = vec3(0.0);

  if (rd.y >= 0.0) {
    col = renderSkyAndCelestial(rd, dayW, twilightW, nightW, travelZ, false);
    col = applyForwardCorridorWalls(col, rd, travelZ, false);
  } else {
    // Forward-Gliding Reflective Death Note Mirror Path & Scrolling Perspective Grid Rails
    float camH = 1.0 + sin(u_time * 1.55) * 0.035;
    float tGround = -camH / min(rd.y, -0.0012);
    vec2 gPos = rd.xz * tGround + vec2(0.0, travelZ * 4.5);
    float distFade = exp(-tGround * 0.055);

    // Animated forward water ripples
    vec2 w1 = gPos * vec2(1.1, 1.6);
    vec2 w2 = gPos * vec2(2.4, 3.2) + vec2(u_time * 0.2, -travelZ * 0.6);
    float eps = 0.09;
    float h0 = noise2D(w1) * 0.6 + noise2D(w2) * 0.4;
    float hx = noise2D(w1 + vec2(eps, 0.0)) * 0.6 + noise2D(w2 + vec2(eps, 0.0)) * 0.4;
    float hz = noise2D(w1 + vec2(0.0, eps)) * 0.6 + noise2D(w2 + vec2(0.0, eps)) * 0.4;
    vec2 grad = (vec2(hx - h0, hz - h0) / eps) * 0.042 * clamp(distFade * 1.5, 0.0, 1.0);
    vec3 wNorm = normalize(vec3(-grad.x, 1.0, -grad.y));

    vec3 reflDir = reflect(rd, wNorm);
    reflDir.y = abs(reflDir.y);

    vec3 reflCol = renderSkyAndCelestial(reflDir, dayW, twilightW, nightW, travelZ, true);
    reflCol = applyForwardCorridorWalls(reflCol, reflDir, travelZ, true);

    // Specular Moon & Theme Corridor Reflection Path
    vec3 moonHalf = normalize(u_moonDir - rd);
    float mTight = pow(max(dot(wNorm, moonHalf), 0.0), 140.0);
    float mWide = pow(max(dot(wNorm, moonHalf), 0.0), 22.0);
    vec3 glitter = (u_accentCol * 1.2 + vec3(0.35)) * (mTight * 2.2 + mWide * 0.42);

    // Forward-scrolling Obsidian Shrine Floor Ribs & Side Guide Lights (creates unmistakable forward speed!)
    float onPath = smoothstep(2.55, 2.25, abs(gPos.x));
    float ribZ = abs(fract(gPos.y * 0.35) - 0.5);
    float laneRib = smoothstep(0.032, 0.0, ribZ) * onPath * distFade;
    float railGlow = (smoothstep(0.14, 0.0, abs(abs(gPos.x) - 2.35)) + smoothstep(0.10, 0.0, abs(abs(gPos.x) - 0.92)) * 0.45) * distFade;

    float fresnel = clamp(0.22 + 0.78 * pow(1.0 - max(dot(-rd, wNorm), 0.0), 3.6), 0.0, 1.0);
    vec3 darkWater = vec3(0.008, 0.006, 0.014) + u_accentCol * 0.015;
    col = mix(darkWater, reflCol * 0.85, fresnel) + glitter;
    col += u_accentCol * (laneRib * 0.52 + railGlow * 0.92);

    // Horizon mist blend
    float shoreMist = exp(rd.y * 42.0);
    vec3 horizCol = vec3(0.04, 0.025, 0.055) + u_accentCol * 0.14;
    col = mix(col, horizCol, shoreMist * 0.65);
  }

  // Subtle vignette + ACES tone map
  float vignette = 1.0 - dot(uv, uv) * 0.20;
  col *= clamp(vignette, 0.58, 1.02);
  vec3 a = col * (col + 0.0245786) - 0.000090537;
  vec3 b = col * (0.983729 * col + 0.4329510) + 0.238081;
  col = clamp(a / b, 0.0, 1.0);
  col = pow(col, vec3(1.0 / 2.2));
  col += (hash12(gl_FragCoord.xy + fract(u_time)) - 0.5) * (1.0 / 255.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function useIsDesktopSkyScreen(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const evaluate = () => {
      const wideScreen = window.matchMedia('(min-width: 1024px)').matches;
      const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent || ''
      );
      setIsDesktop(wideScreen && !mobileUA);
    };

    const initTimer = window.setTimeout(evaluate, 0);
    const mq = window.matchMedia('(min-width: 1024px)');
    mq.addEventListener('change', evaluate);
    window.addEventListener('resize', evaluate);
    return () => {
      window.clearTimeout(initTimer);
      mq.removeEventListener('change', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  return isDesktop;
}

export default function CinematicSkyBackground({
  overrideHour = null,
  isBoss = false,
  cinemaMode = false,
  themeVariant = 'death_note',
}: {
  overrideHour?: number | null;
  isBoss?: boolean;
  cinemaMode?: boolean;
  themeVariant?: SkyThemeVariant;
}) {
  const isDesktop = useIsDesktopSkyScreen();
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overrideHourRef = useRef<number | null>(overrideHour);
  const isBossRef = useRef<boolean>(isBoss);
  const themeVariantRef = useRef<SkyThemeVariant>(themeVariant);
  const [useFallback2D, setUseFallback2D] = useState<boolean>(false);

  useEffect(() => {
    overrideHourRef.current = overrideHour;
  }, [overrideHour]);

  useEffect(() => {
    isBossRef.current = isBoss;
  }, [isBoss]);

  useEffect(() => {
    themeVariantRef.current = themeVariant;
  }, [themeVariant]);

  const mouseTargetRef = useRef({ x: 0, y: 0 });
  const mouseCurrentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!isDesktop) return;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      mouseTargetRef.current.x = Math.max(-1, Math.min(1, nx));
      mouseTargetRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [isDesktop]);

  // 1. HARDWARE-ACCELERATED WEBGL 3D FORWARD-TRAVELLING DEATH NOTE ENGINE (LAPTOP & DESKTOP)
  useEffect(() => {
    if (!isDesktop || useFallback2D) return;
    const canvas = glCanvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      const t = window.setTimeout(() => setUseFallback2D(true), 0);
      return () => window.clearTimeout(t);
    }

    const compileShader = (type: number, src: string): WebGLShader | null => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      const t = window.setTimeout(() => setUseFallback2D(true), 0);
      return () => window.clearTimeout(t);
    }

    const prog = gl.createProgram();
    if (!prog) {
      const t = window.setTimeout(() => setUseFallback2D(true), 0);
      return () => window.clearTimeout(t);
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const t = window.setTimeout(() => setUseFallback2D(true), 0);
      return () => window.clearTimeout(t);
    }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uSunDir = gl.getUniformLocation(prog, 'u_sunDir');
    const uMoonDir = gl.getUniformLocation(prog, 'u_moonDir');
    const uMoonPhase = gl.getUniformLocation(prog, 'u_moonPhase');
    const uIsBoss = gl.getUniformLocation(prog, 'u_isBoss');
    const uHorizonShift = gl.getUniformLocation(prog, 'u_horizonShift');
    const uAccentCol = gl.getUniformLocation(prog, 'u_accentCol');

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setUseFallback2D(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    let rafId = 0;
    const startMs = performance.now();

    const render = () => {
      if (!document.hidden) {
        updateSize();
        const elapsedSec = (performance.now() - startMs) * 0.001;

        mouseCurrentRef.current.x += (mouseTargetRef.current.x - mouseCurrentRef.current.x) * 0.045;
        mouseCurrentRef.current.y += (mouseTargetRef.current.y - mouseCurrentRef.current.y) * 0.045;

        const now = new Date();
        const info = getCelestialTimeInfo(overrideHourRef.current, now);
        const lunar = getRealLunarPhase(now);
        const { sunDir, moonDir } = computeCelestialVectors(info.hours, lunar.phase);
        const [ar, ag, ab] = getThemeRgb(themeVariantRef.current, isBossRef.current);

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, elapsedSec);
        gl.uniform2f(uMouse, mouseCurrentRef.current.x, mouseCurrentRef.current.y);
        gl.uniform3f(uSunDir, sunDir[0], sunDir[1], sunDir[2]);
        gl.uniform3f(uMoonDir, moonDir[0], moonDir[1], moonDir[2]);
        gl.uniform1f(uMoonPhase, lunar.phase);
        gl.uniform1f(uIsBoss, isBossRef.current ? 1.0 : 0.0);
        gl.uniform1f(uHorizonShift, 0.09);
        gl.uniform3f(uAccentCol, ar, ag, ab);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
    };
  }, [isDesktop, useFallback2D]);

  // 2. 3D Z-DEPTH FORWARD-WARP DEATH NOTE EMBERS, CORRIDOR RIBS (MOBILE / 2D FALLBACK)
  useEffect(() => {
    const fxCanvas = fxCanvasRef.current;
    if (!fxCanvas) return;
    const ctx = fxCanvas.getContext('2d');
    if (!ctx) return;

    const particleCount = isDesktop ? 76 : 32;
    const stars = Array.from({ length: particleCount }).map(() => ({
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 1.9,
      z: Math.random() * 0.95 + 0.05,
      speed: 0.22 + Math.random() * 0.34,
      size: 1.0 + Math.random() * 2.2,
      hue: Math.random(),
    }));

    const resizeFx = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (fxCanvas.width !== w || fxCanvas.height !== h) {
        fxCanvas.width = w;
        fxCanvas.height = h;
      }
    };
    resizeFx();
    window.addEventListener('resize', resizeFx);

    let rafId = 0;
    let lastMs = performance.now();

    const drawFx = (nowMs: number) => {
      const dt = Math.min(0.05, (nowMs - lastMs) * 0.001);
      lastMs = nowMs;

      if (!document.hidden) {
        resizeFx();
        const w = fxCanvas.width;
        const h = fxCanvas.height;
        const cx = w * 0.5 + mouseCurrentRef.current.x * (isDesktop ? -32 : 0);
        const cy = h * 0.44 + mouseCurrentRef.current.y * (isDesktop ? -20 : 0);

        const variant = themeVariantRef.current;
        const isPink = variant === 'sakura_pink' && !isBossRef.current;
        const isCyan = variant === 'l_sapphire' && !isBossRef.current;
        const isGold = variant === 'kira_gold' && !isBossRef.current;

        const accentRgb = isPink
          ? '244, 114, 182'
          : isCyan
          ? '56, 189, 248'
          : isGold
          ? '251, 191, 36'
          : '239, 68, 68';

        ctx.clearRect(0, 0, w, h);

        // Mobile or WebGL-Fallback: Draw lightweight 2D Forward-Travelling Death Note Horizon & Pillars
        if (!isDesktop || useFallback2D) {
          const t = nowMs * 0.001;
          const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
          bgGrad.addColorStop(0, isPink ? '#180512' : '#080208');
          bgGrad.addColorStop(0.45, isPink ? '#2d0b22' : '#16060c');
          bgGrad.addColorStop(1, '#040207');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // Glowing Death Note Moon
          const moonR = Math.min(w, h) * 0.08;
          const mx = w * 0.58;
          const my = h * 0.25;
          const glow = ctx.createRadialGradient(mx, my, moonR * 0.3, mx, my, moonR * 3.8);
          glow.addColorStop(0, `rgba(${accentRgb}, 0.55)`);
          glow.addColorStop(0.4, `rgba(${accentRgb}, 0.16)`);
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(mx, my, moonR * 3.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isPink ? '#fce7f3' : '#fee2e2';
          ctx.beginPath();
          ctx.arc(mx, my, moonR, 0, Math.PI * 2);
          ctx.fill();

          // Perspective Forward Road/Corridor Ribs rushing toward bottom of screen!
          const horizY = h * 0.48;
          const numRibs = 12;
          ctx.strokeStyle = `rgba(${accentRgb}, 0.32)`;
          ctx.lineWidth = 1.25;
          for (let i = 0; i < numRibs; i++) {
            const zNorm = ((i / numRibs) + (t * 0.42)) % 1.0;
            const perspY = horizY + Math.pow(zNorm, 2.35) * (h - horizY);
            const spread = 20 + Math.pow(zNorm, 1.8) * (w * 0.62);
            ctx.beginPath();
            ctx.moveTo(w * 0.5 - spread, perspY);
            ctx.lineTo(w * 0.5 + spread, perspY);
            ctx.stroke();

            // Passing Left/Right Death Note Torii Pillars rushing outward & forward!
            if (i % 2 === 0) {
              const pHeight = 28 + Math.pow(zNorm, 1.65) * (h * 0.36);
              const pAlpha = Math.sin(zNorm * Math.PI) * 0.55;
              ctx.fillStyle = `rgba(10, 4, 12, ${Math.max(0.2, pAlpha)})`;
              ctx.fillRect(w * 0.5 - spread - 6, perspY - pHeight, 6, pHeight);
              ctx.fillRect(w * 0.5 + spread, perspY - pHeight, 6, pHeight);
            }
          }

          // Vanishing perspective guide rails
          ctx.beginPath();
          ctx.moveTo(w * 0.5 - 16, horizY);
          ctx.lineTo(-w * 0.1, h);
          ctx.moveTo(w * 0.5 + 16, horizY);
          ctx.lineTo(w * 1.1, h);
          ctx.stroke();
        }

        // True Z-Warp Streaks Flying Past Camera (on BOTH Desktop over WebGL and Mobile!)
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const prevZ = s.z;
          s.z -= s.speed * dt;
          if (s.z <= 0.04) {
            s.x = (Math.random() - 0.5) * 2.4;
            s.y = (Math.random() - 0.5) * 1.9;
            s.z = 1.0;
            continue;
          }

          const px = cx + (s.x / s.z) * (w * 0.36);
          const py = cy + (s.y / s.z) * (h * 0.36);
          const ox = cx + (s.x / prevZ) * (w * 0.36);
          const oy = cy + (s.y / prevZ) * (h * 0.36);

          if (px < -40 || px > w + 40 || py < -40 || py > h + 40) continue;

          const depthAlpha = Math.min(0.85, (1.0 - s.z) * 0.95);
          const colorStr =
            s.hue > 0.38 ? `rgba(${accentRgb}, ${depthAlpha})` : `rgba(255, 235, 240, ${depthAlpha * 0.85})`;

          ctx.strokeStyle = colorStr;
          ctx.lineWidth = Math.max(1.0, (1.0 - s.z) * s.size * 1.4);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }
      rafId = window.requestAnimationFrame(drawFx);
    };

    rafId = window.requestAnimationFrame(drawFx);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeFx);
    };
  }, [isDesktop, useFallback2D]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#040208]"
      aria-hidden="true"
    >
      {isDesktop && !useFallback2D && (
        <canvas
          ref={glCanvasRef}
          className="absolute inset-0 w-full h-full block"
        />
      )}
      <canvas
        ref={fxCanvasRef}
        className="absolute inset-0 w-full h-full block"
      />
      {/* Balanced Death Note contrast scrim for crisp legibility over forward-moving 3D world */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
          cinemaMode
            ? 'opacity-0'
            : themeVariant === 'sakura_pink' && !isBoss
            ? 'bg-gradient-to-b from-[#11050d]/52 via-[#09030b]/36 to-[#050207]/60 opacity-100'
            : 'bg-gradient-to-b from-[#070309]/50 via-[#05040c]/36 to-[#040208]/60 opacity-100'
        }`}
      />
    </div>
  );
}
