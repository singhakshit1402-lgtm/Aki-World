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

  let phaseLabel = 'Horror Death Note Night';
  let phaseIcon = '🌕';
  if (hours >= 5.0 && hours < 6.75) {
    phaseLabel = 'Golden Dawn';
    phaseIcon = '🌅';
  } else if (hours >= 6.75 && hours < 11.0) {
    phaseLabel = 'Morning Sun';
    phaseIcon = '🌤️';
  } else if (hours >= 11.0 && hours < 16.25) {
    phaseLabel = 'High Daylight';
    phaseIcon = '☀️';
  } else if (hours >= 16.25 && hours < 18.6) {
    phaseLabel = 'Crimson Sunset';
    phaseIcon = '🌇';
  } else if (hours >= 18.6 && hours < 20.0) {
    phaseLabel = 'Blood Twilight';
    phaseIcon = '🌆';
  } else {
    phaseLabel = 'Shinigami Horror Night';
    phaseIcon = '🌑';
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
  // Smooth 24h Solar Arc: 06:00 East Dawn -> 12:00 Visible Upper-Sky Sun -> 18:00 West Sunset -> Midnight Below
  const solarAngle = ((hours - 6.0) / 24.0) * Math.PI * 2.0;
  const sunRawX = Math.cos(solarAngle) * 0.56;
  const sunRawY = Math.sin(solarAngle) * 0.24 + 0.04;
  const sunRawZ = 0.88;
  const sunLen = Math.hypot(sunRawX, sunRawY, sunRawZ) || 1.0;
  const sunDir: [number, number, number] = [sunRawX / sunLen, sunRawY / sunLen, sunRawZ / sunLen];

  // Opposite-phase Lunar Arc: rises cleanly as Sun sets, arcing over the dark red-black clouds at night
  const phaseDrift = (lunarPhase - 0.5) * 0.26 + 0.20;
  const moonAngle = solarAngle + Math.PI + phaseDrift;
  const moonRawX = Math.cos(moonAngle) * 0.52;
  const moonRawY = Math.sin(moonAngle) * 0.24 + 0.05;
  const moonRawZ = 0.88;
  const moonLen = Math.hypot(moonRawX, moonRawY, moonRawZ) || 1.0;
  const moonDir: [number, number, number] = [moonRawX / moonLen, moonRawY / moonLen, moonRawZ / moonLen];

  return { sunDir, moonDir };
}

function getThemeRgb(variant: SkyThemeVariant): [number, number, number] {
  if (variant === 'sakura_pink') return [0.98, 0.44, 0.72]; // Bright Luminous Sakura Pink
  if (variant === 'l_sapphire') return [0.28, 0.78, 1.0]; // Bright Electric L Sapphire
  if (variant === 'kira_gold') return [1.0, 0.74, 0.24]; // Bright Radiant Kira Gold
  return [0.96, 0.18, 0.26]; // Vivid Shinigami Crimson Red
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
  float a = 0.52;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise2D(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

vec3 renderMeteors(vec3 rd, float nightW, float twilightW, float t, bool isReflection) {
  float vis = clamp(nightW * 1.1 + twilightW * 0.55 + 0.12, 0.0, 1.0) * smoothstep(0.015, 0.14, rd.y);
  if (vis < 0.02) return vec3(0.0);

  vec3 meteorCol = vec3(0.0);
  vec2 p = vec2(rd.x / max(0.22, rd.z + 0.65), rd.y);

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float period = 3.2 + fi * 1.15;
    float cycleTime = t * (0.92 + fi * 0.11) + fi * 2.37;
    float cycleId = floor(cycleTime / period);
    float phase = fract(cycleTime / period);

    // Each meteor blazes across cleanly in the active 38% fraction of its orbit cycle
    float activeMask = smoothstep(0.0, 0.07, phase) * (1.0 - smoothstep(0.32, 0.44, phase));
    if (activeMask > 0.005) {
      vec3 rnd = hash33(vec3(cycleId, fi * 7.3, 19.1));
      vec2 startPos = vec2(-0.78 + rnd.x * 1.38, 0.20 + rnd.y * 0.28);
      float slopeSign = mix(-1.0, 1.0, step(0.35, rnd.z));
      vec2 dir = normalize(vec2(0.84 * slopeSign, -(0.36 + rnd.z * 0.24)));

      float travel = (phase / 0.42) * (0.42 + rnd.x * 0.28);
      vec2 headPos = startPos + dir * travel;
      vec2 rel = p - headPos;
      float along = dot(rel, -dir); // positive behind the head along wake
      float perp = abs(dot(rel, vec2(-dir.y, dir.x)));

      float tailLen = isReflection ? 0.18 : 0.24;
      float alongMask = smoothstep(-0.008, 0.0, along) * exp(-along / max(0.04, tailLen * 0.45)) * step(along, tailLen);
      float thickness = mix(0.0022, 0.0005, clamp(along / tailLen, 0.0, 1.0));
      float wakeGlow = smoothstep(thickness * 4.5, 0.0, perp) * alongMask;
      float headDist = length(rel);
      float coreHead = smoothstep(0.0055, 0.0006, headDist);
      float haloHead = exp(-headDist * 95.0);

      vec3 nightTint = mix(vec3(1.0, 0.22, 0.28), u_accentCol * 1.15 + vec3(0.45, 0.15, 0.1), 0.35);
      vec3 headTint = mix(vec3(1.0, 0.94, 0.88), nightTint, 0.35);
      vec3 wakeTint = mix(nightTint, vec3(0.85, 0.12, 0.22), clamp(nightW, 0.0, 1.0));

      float intensity = activeMask * vis * (isReflection ? 0.82 : 1.35);
      meteorCol += (headTint * (coreHead * 2.4 + haloHead * 0.9) + wakeTint * wakeGlow * 1.45) * intensity;
    }
  }
  return meteorCol;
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
  float horizonCurve = pow(1.0 - h, 2.5);

  // HORROR NIGHT: Real-world moonlit storm depth blended cleanly with vivid theme rim glow (brighter, never dull)
  vec3 nightZenith = mix(vec3(0.012, 0.005, 0.014), u_accentCol * 0.055, 0.45);
  vec3 nightHorizon = mix(vec3(0.32, 0.025, 0.048), u_accentCol * 0.28, 0.45);
  vec3 nightCol = mix(nightZenith, nightHorizon, horizonCurve);

  // EVENING / SUNSET TO HORROR DUSK: Real Rayleigh-Mie molten orange -> crimson -> twilight indigo
  vec3 twZenith = mix(vec3(0.08, 0.04, 0.16), u_accentCol * 0.14, 0.25);
  vec3 twMid = mix(vec3(0.48, 0.11, 0.22), u_accentCol * 0.42, 0.25);
  vec3 twHoriz = mix(vec3(1.0, 0.42, 0.14), u_accentCol * 0.95, 0.28);
  vec3 twCol = mix(mix(twZenith, twMid, smoothstep(0.0, 0.52, 1.0 - h)), twHoriz, pow(1.0 - h, 3.2));

  // MORNING & DAYLIGHT: Fresh crisp sunlit cerulean azure + luminous golden morning warmth (no dim haze!)
  float lowSunWarm = smoothstep(0.32, 0.02, u_sunDir.y) * dayW;
  vec3 dayZenith = vec3(0.055, 0.22, 0.52) + u_accentCol * 0.08;
  vec3 dayHoriz = mix(vec3(0.36, 0.62, 0.88), vec3(0.98, 0.68, 0.38), lowSunWarm * 0.55) + u_accentCol * 0.14;
  vec3 dayCol = mix(dayZenith, dayHoriz, pow(1.0 - h, 2.2));

  float weightSum = max(dayW + twilightW + nightW, 0.001);
  vec3 col = (dayCol * dayW + twCol * twilightW + nightCol * nightW) / weightSum;

  // Solar Forward Mie Glow
  float sunDot = max(dot(rd, u_sunDir), 0.0);
  float sunVis = smoothstep(-0.18, 0.12, u_sunDir.y);
  vec3 sunScatter = mix(vec3(1.0, 0.42, 0.14), vec3(1.0, 0.88, 0.62), smoothstep(0.0, 0.35, u_sunDir.y));
  col += sunScatter * pow(sunDot, 4.2) * 0.58 * sunVis;

  // Horror Movie Moon Halo & Mist Glow
  float moonDot = max(dot(rd, u_moonDir), 0.0);
  float moonVis = smoothstep(-0.08, 0.12, u_moonDir.y) * max(nightW, 0.26);
  vec3 moonAuraCol = mix(vec3(0.86, 0.12, 0.22), u_accentCol * 1.05, 0.42);
  col += moonAuraCol * pow(moonDot, 5.5) * 0.62 * moonVis;

  return col;
}

vec3 renderSkyAndCelestial(vec3 rd, float dayW, float twilightW, float nightW, float travelZ, bool isReflection) {
  vec3 col = getAtmosphereBase(rd, dayW, twilightW, nightW);

  // 1. Stars + Blood Crimson Shinigami Mist (at night / twilight)
  float starVis = clamp(nightW + twilightW * 0.35, 0.0, 1.0) * smoothstep(-0.02, 0.18, rd.y);
  if (starVis > 0.01) {
    float pitchTilt = u_time * 0.008;
    float cs = cos(pitchTilt);
    float sn = sin(pitchTilt);
    vec3 starRd = vec3(rd.x, rd.y * cs - rd.z * sn, rd.y * sn + rd.z * cs);
    float s1 = starLayer(starRd, 84.0, 0.095);
    float s2 = starLayer(starRd + vec3(1.5, 2.8, 3.1), 145.0, 0.13);
    vec3 sCol = mix(vec3(0.95, 0.88, 0.92), vec3(1.0, 0.45, 0.45), 0.32);
    // Clouds later occlude dimmed stars cleanly for horror atmosphere
    col += (s1 * 1.15 * sCol + s2 * 0.48) * starVis;
  }

  // 2. 3D Cratered Blood / Death Note Moon (with Shinigami Halo Ring)
  vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), u_moonDir + vec3(0.0001, 0.0, 0.0)));
  vec3 mUp = cross(u_moonDir, mRight);
  float moonR = 0.058;
  vec2 mLoc = vec2(dot(rd, mRight), dot(rd, mUp)) / moonR;
  float mDist = length(mLoc);
  float moonAbove = smoothstep(-0.06, 0.04, u_moonDir.y);

  if (!isReflection && moonAbove > 0.01) {
    float ringDist = abs(mDist - 1.58);
    float haloRing = smoothstep(0.045, 0.0, ringDist);
    float runePulse = 0.55 + 0.45 * sin(atan(mLoc.y, mLoc.x) * 12.0 + u_time * 1.3);
    vec3 ringCol = mix(vec3(0.88, 0.08, 0.16), u_accentCol, 0.35);
    col += ringCol * haloRing * (0.30 + 0.32 * runePulse) * moonAbove * max(nightW, 0.35);
  }

  float mDot = max(dot(rd, u_moonDir), 0.0);
  col += mix(vec3(0.88, 0.10, 0.16), u_accentCol, 0.35) * pow(mDot, 72.0) * 0.65 * moonAbove * max(nightW, 0.25);

  if (mDist < 1.0 && dot(rd, u_moonDir) > 0.0 && moonAbove > 0.01) {
    float z = sqrt(max(0.0, 1.0 - mDist * mDist));
    vec3 mNorm = normalize(vec3(mLoc.x, mLoc.y, z));
    vec3 surf = mNorm * 2.8;
    float maria = noise3D(surf) * 0.65 + noise3D(surf * 2.2) * 0.35;
    float craters = noise3D(surf * 6.5);
    vec3 albedo = mix(vec3(0.32, 0.24, 0.28), vec3(0.96, 0.88, 0.90), smoothstep(0.35, 0.68, maria));
    albedo *= mix(0.80, 1.16, craters);
    float phaseA = u_moonPhase * 6.2831853;
    vec3 lDir = normalize(vec3(-sin(phaseA), 0.18, -cos(phaseA)));
    float lit = smoothstep(-0.08, 0.22, dot(mNorm, lDir));
    float diff = mix(0.14, 1.28, lit);
    // Crimson/Blood-rose tint at night, crisp silver-white in day
    vec3 nightMoonTint = mix(vec3(1.12, 0.36, 0.38), vec3(1.0, 0.62, 0.72), max(0.0, u_accentCol.g - 0.2));
    vec3 tint = mix(vec3(0.92, 0.95, 1.0), nightMoonTint, max(nightW, twilightW * 0.6));
    vec3 moonCol = albedo * diff * tint * 1.52;
    float aa = smoothstep(1.0, 0.955, mDist);
    float dayBlend = mix(1.0, 0.45, dayW);
    col = mix(col, max(col * (1.0 - lit * 0.4) * dayW, moonCol * dayBlend + col * dayW * 0.55), aa * moonAbove);
  }

  // 3. Blazing HDR 3D Sun + Corona + Cinema Lens Streak (Daylight & Sunset!)
  float sDot = max(dot(rd, u_sunDir), 0.0);
  float sunAbove = smoothstep(-0.06, 0.05, u_sunDir.y);
  if (sunAbove > 0.01) {
    float sunAngle = acos(clamp(sDot, -1.0, 1.0));
    float sunRadius = 0.042;
    float sunDisk = smoothstep(sunRadius * 1.15, sunRadius * 0.85, sunAngle);
    vec3 sunCoreCol = mix(vec3(1.0, 0.36, 0.10), vec3(1.0, 0.96, 0.85), smoothstep(0.0, 0.25, u_sunDir.y));
    col += sunCoreCol * sunDisk * 3.6 * sunAbove;
    col += sunCoreCol * pow(sDot, 150.0) * 1.8 * sunAbove;
    col += vec3(1.0, 0.52, 0.18) * pow(sDot, 28.0) * 0.52 * sunAbove;

    if (!isReflection) {
      vec3 sRight = normalize(cross(vec3(0.0, 1.0, 0.0), u_sunDir + vec3(0.0001, 0.0, 0.0)));
      vec3 sUp = cross(u_sunDir, sRight);
      vec2 sLocal = vec2(dot(rd, sRight), dot(rd, sUp));
      float streak = exp(-abs(sLocal.y) * 92.0) * exp(-abs(sLocal.x) * 3.8);
      vec3 flareTint = mix(vec3(1.0, 0.48, 0.18), vec3(0.80, 0.90, 1.0), smoothstep(0.1, 0.35, u_sunDir.y));
      col += flareTint * streak * 0.42 * sunAbove;
    }
  }

  // 4. Domain-Warped Turbulent Horror Storm Clouds & Sheet-Lightning Veins
  if (rd.y > 0.008) {
    float cDist = 1.0 / (rd.y + 0.068);
    vec2 cloudUV = vec2(rd.x * cDist * 0.55, cDist * 0.68 + travelZ * 0.26);
    vec2 warpField = vec2(
      fbmClouds(cloudUV * 1.25 + vec2(travelZ * 0.04, 1.9)),
      fbmClouds(cloudUV * 1.25 + vec2(5.1, -travelZ * 0.035))
    );
    float dMacro = fbmClouds(cloudUV + (warpField - 0.5) * 0.68);
    float dTendrils = noise2D(cloudUV * 4.4 + warpField * 2.2) * 0.16;
    float dBase = clamp(dMacro + dTendrils - 0.06, 0.0, 1.0);

    // Towering brooding supercell storm cover at night with sharp dark silhouettes
    float coverage = mix(0.46, 0.35, nightW);
    float cloudDensity = smoothstep(coverage, 0.74, dBase);

    if (cloudDensity > 0.005) {
      vec3 activeLightDir = u_sunDir.y > -0.02 ? u_sunDir : u_moonDir;
      float shadowStep = fbmClouds(cloudUV + (warpField - 0.5) * 0.62 + normalize(activeLightDir.xz + vec2(0.001, 0.01)) * 0.15);
      float rawDiff = clamp((dBase - shadowStep) * 4.2 + 0.38, 0.0, 1.0);
      float lightDiff = mix(rawDiff, pow(rawDiff, 2.2), nightW);

      // Night Horror Cloud Palette: dark storm cumulonimbus bellies carved by bright moonlight + theme crimson/silver rims
      vec3 cloudDarkNight = mix(vec3(0.012, 0.004, 0.010), u_accentCol * 0.04, 0.25);
      vec3 cloudLitNight = mix(vec3(0.72, 0.14, 0.22), vec3(0.88, 0.74, 0.84), 0.34) + u_accentCol * 0.28;

      // Branching lightning fissures & eerie moonlight highlights inside night horror storm clouds
      float lPhase = fract(u_time * 0.22);
      float lStrike = smoothstep(0.036, 0.012, abs(lPhase - 0.22)) + 0.78 * smoothstep(0.028, 0.008, abs(lPhase - 0.265));
      float lPatch = smoothstep(0.50, 0.82, noise2D(cloudUV * 0.42 + vec2(floor(u_time * 0.22) * 3.7, 1.2)));
      float lVeins = pow(max(0.0, 1.0 - abs(noise2D(cloudUV * 3.8 + warpField * 2.4) - 0.5) * 8.2), 2.8);
      cloudLitNight += mix(vec3(1.0, 0.34, 0.40), vec3(0.92, 0.88, 1.0), 0.35) * (lStrike * lPatch * 1.35 + lVeins * (0.38 + lStrike * 1.65)) * nightW;

      vec3 cloudDarkTw = vec3(0.14, 0.04, 0.11);
      vec3 cloudLitTw = mix(vec3(1.0, 0.45, 0.20), u_accentCol * 1.1, 0.22);

      vec3 cloudDarkDay = vec3(0.38, 0.48, 0.64);
      vec3 cloudLitDay = vec3(1.0, 0.99, 0.96);

      float wSum = max(dayW + twilightW + nightW, 0.001);
      vec3 cDark = (cloudDarkDay * dayW + cloudDarkTw * twilightW + cloudDarkNight * nightW) / wSum;
      vec3 cLit = (cloudLitDay * dayW + cloudLitTw * twilightW + cloudLitNight * nightW) / wSum;

      float activeDot = max(dot(rd, activeLightDir), 0.0);
      float silverLining = pow(activeDot, 6.0) * (1.0 - cloudDensity * 0.42) * mix(0.95, 1.48, nightW);
      vec3 silverCol = u_sunDir.y > -0.02
        ? vec3(1.0, 0.74, 0.42)
        : mix(vec3(1.0, 0.42, 0.50), u_accentCol * 1.15 + vec3(0.28), 0.42);

      vec3 cloudCol = mix(cDark, cLit, lightDiff) + silverCol * silverLining;
      float horizFade = smoothstep(0.008, 0.13, rd.y);
      float cloudAlpha = cloudDensity * mix(0.82, 0.96, nightW) * horizFade;
      col = mix(col, cloudCol, cloudAlpha);
    }

    // Real-World Horror Ground Fog & Drifting Night Mist Bank along the Horizon
    float fogVis = smoothstep(0.19, 0.0, rd.y) * max(nightW, twilightW * 0.45);
    if (fogVis > 0.01) {
      float fogNoise = fbmClouds(vec2(rd.x * 3.2 + travelZ * 0.16, rd.y * 8.0 + sin(u_time * 0.25) * 0.2));
      vec3 fogCol = mix(vec3(0.32, 0.06, 0.12), u_accentCol * 0.65 + vec3(0.18, 0.18, 0.24), 0.48);
      col = mix(col, fogCol, smoothstep(0.32, 0.80, fogNoise) * fogVis * 0.46);
    }
  }

  // 5. Blazing Diagonal Meteor Shower (glides above cloud breaks & reflects cleanly in lake water!)
  col += renderMeteors(rd, nightW, twilightW, u_time, isReflection);

  return col;
}

// Forward-Gliding 3D Flanking Monoliths / Death Note Corridor Walls
vec3 applyForwardCorridorWalls(vec3 baseCol, vec3 rd, float dayW, float twilightW, float nightW, float travelZ, bool isReflection) {
  vec3 col = baseCol;
  if (abs(rd.x) > 0.045) {
    float wallT = 2.6 / abs(rd.x);
    float worldZ = rd.z * wallT + travelZ * 4.5;
    float wallY = rd.y * wallT;

    float ridgeNoise = noise2D(vec2(worldZ * 0.18, sign(rd.x) * 4.7));
    float ridgeH = -0.05 + ridgeNoise * 0.42;

    float cellZ = mod(worldZ, 6.5);
    float pillarMask = smoothstep(0.65, 0.35, abs(cellZ - 3.25));
    float pillarH = mix(ridgeH, 0.78 + 0.25 * hash12(vec2(floor(worldZ / 6.5), sign(rd.x))), pillarMask);

    if (wallY < pillarH && wallY >= -1.0) {
      float depthFog = exp(-wallT * 0.075);
      vec3 obsidianWall = mix(vec3(0.018, 0.012, 0.022), vec3(0.006, 0.003, 0.006), pillarMask);

      // Glowing Death Note Crimson / Theme strip on rushing monoliths
      if (!isReflection && pillarMask > 0.45 && wallY > 0.02 && wallY < 0.68) {
        float stripe = smoothstep(0.14, 0.0, abs(cellZ - 3.25));
        float pulse = 0.6 + 0.4 * sin(worldZ * 0.6 - u_time * 3.0);
        vec3 runeGlow = mix(u_accentCol, vec3(0.95, 0.10, 0.16), nightW * 0.55);
        obsidianWall += runeGlow * stripe * pulse * 0.90 * depthFog;
      }

      float rim = smoothstep(pillarH, pillarH - 0.08, wallY);
      vec3 rimCol = u_sunDir.y > -0.02
        ? vec3(1.0, 0.58, 0.26)
        : mix(u_accentCol, vec3(0.88, 0.08, 0.14), nightW * 0.65);
      obsidianWall += rimCol * (1.0 - rim) * 0.42 * depthFog;

      vec3 farFogCol = mix(
        mix(vec3(0.12, 0.01, 0.022), u_accentCol * 0.18, 0.35),
        mix(vec3(0.28, 0.12, 0.14), vec3(0.12, 0.22, 0.38), dayW),
        clamp(dayW + twilightW * 0.75, 0.0, 1.0)
      );
      col = mix(farFogCol, obsidianWall, clamp(depthFog, 0.0, 1.0));
    }
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float travelZ = u_time * 1.45;

  float yaw = u_mouse.x * 0.22 + sin(u_time * 0.35) * 0.022;
  float pitch = u_horizonShift - u_mouse.y * 0.10 + sin(u_time * 1.55) * 0.004;

  vec3 camFwd = normalize(vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)));
  vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), camFwd));
  vec3 camUp = cross(camFwd, camRight);
  vec3 rd = normalize(camFwd + uv.x * camRight * 1.05 + uv.y * camUp * 1.05);

  float dayW = smoothstep(-0.04, 0.24, u_sunDir.y);
  float twilightW = exp(-pow((u_sunDir.y - 0.035) / 0.125, 2.0)) * 1.15;
  float nightW = smoothstep(0.08, -0.14, u_sunDir.y);

  vec3 col = vec3(0.0);

  if (rd.y >= 0.0) {
    col = renderSkyAndCelestial(rd, dayW, twilightW, nightW, travelZ, false);
    col = applyForwardCorridorWalls(col, rd, dayW, twilightW, nightW, travelZ, false);

    // Crepuscular Sun God-Ray Shafts in Daytime
    float sunVis = smoothstep(-0.05, 0.12, u_sunDir.y);
    if (sunVis > 0.01 && dot(rd, u_sunDir) > 0.35) {
      float rayAngle = atan(rd.y - u_sunDir.y, rd.x - u_sunDir.x);
      float shafts = (sin(rayAngle * 14.0 + u_time * 0.15) * 0.5 + 0.5) * (sin(rayAngle * 23.0 - u_time * 0.1) * 0.5 + 0.5);
      float falloff = pow(max(dot(rd, u_sunDir), 0.0), 6.0);
      vec3 rayCol = mix(vec3(1.0, 0.45, 0.16), vec3(1.0, 0.86, 0.62), dayW);
      col += rayCol * shafts * falloff * 0.26 * sunVis;
    }
  } else {
    float camH = 1.0 + sin(u_time * 1.55) * 0.035;
    float tGround = -camH / min(rd.y, -0.0012);
    vec2 gPos = rd.xz * tGround + vec2(0.0, travelZ * 4.5);
    float distFade = exp(-tGround * 0.055);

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
    reflCol = applyForwardCorridorWalls(reflCol, reflDir, dayW, twilightW, nightW, travelZ, true);

    // Dual Sun + Crimson Moon Specular Water Glitter Trails
    float sWaterVis = smoothstep(-0.04, 0.08, u_sunDir.y);
    float mWaterVis = smoothstep(-0.02, 0.09, u_moonDir.y) * max(nightW, 0.22);

    vec3 sunHalf = normalize(u_sunDir - rd);
    vec3 sGlitterCol = mix(vec3(1.0, 0.42, 0.14), vec3(1.0, 0.90, 0.65), dayW);
    vec3 moonHalf = normalize(u_moonDir - rd);
    vec3 mGlitterCol = mix(vec3(0.95, 0.18, 0.24), u_accentCol * 1.15, 0.4);

    vec3 totalGlitter =
      sGlitterCol * (pow(max(dot(wNorm, sunHalf), 0.0), 170.0) * 2.4 + pow(max(dot(wNorm, sunHalf), 0.0), 26.0) * 0.34) * sWaterVis +
      mGlitterCol * (pow(max(dot(wNorm, moonHalf), 0.0), 160.0) * 2.5 + pow(max(dot(wNorm, moonHalf), 0.0), 24.0) * 0.42) * mWaterVis;

    // Forward-scrolling Obsidian Shrine Floor Ribs & Side Guide Lights
    float onPath = smoothstep(2.55, 2.25, abs(gPos.x));
    float ribZ = abs(fract(gPos.y * 0.35) - 0.5);
    float laneRib = smoothstep(0.032, 0.0, ribZ) * onPath * distFade;
    float railGlow = (smoothstep(0.14, 0.0, abs(abs(gPos.x) - 2.35)) + smoothstep(0.10, 0.0, abs(abs(gPos.x) - 0.92)) * 0.45) * distFade;

    float fresnel = clamp(0.20 + 0.80 * pow(1.0 - max(dot(-rd, wNorm), 0.0), 3.6), 0.0, 1.0);
    vec3 darkWater = mix(
      vec3(0.012, 0.004, 0.008),
      vec3(0.015, 0.040, 0.075),
      dayW * 0.65
    );
    vec3 pathGlowCol = mix(u_accentCol, vec3(0.90, 0.08, 0.14), nightW * 0.55);
    col = mix(darkWater, reflCol * 0.86, fresnel) + totalGlitter + pathGlowCol * (laneRib * 0.52 + railGlow * 0.90);

    float shoreMist = exp(rd.y * 42.0);
    vec3 horizCol = getAtmosphereBase(vec3(rd.x, 0.01, rd.z), dayW, twilightW, nightW);
    col = mix(col, horizCol * 0.84, shoreMist * 0.62);
  }

  float vignette = 1.0 - dot(uv, uv) * 0.16;
  col *= clamp(vignette, 0.68, 1.06);
  col *= mix(1.08, 1.02, dayW);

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

  // 1. HARDWARE-ACCELERATED WEBGL 3D FORWARD-TRAVELLING SUN-TO-MOON & HORROR NIGHT ENGINE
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
      // Scale internal shader resolution smoothly (0.68 max) so laptop GPUs never lag behind chat glass panels
      const dpr = Math.min(window.devicePixelRatio || 1, 0.70);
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
    let lastRenderMs = 0;

    const render = (nowMs: number) => {
      // Throttle heavy raymarched WebGL sky cleanly to ~30fps on laptops to prevent chat input/scroll lag
      if (!document.hidden && nowMs - lastRenderMs >= 32) {
        lastRenderMs = nowMs;
        updateSize();
        const elapsedSec = (nowMs - startMs) * 0.001;

        mouseCurrentRef.current.x += (mouseTargetRef.current.x - mouseCurrentRef.current.x) * 0.045;
        mouseCurrentRef.current.y += (mouseTargetRef.current.y - mouseCurrentRef.current.y) * 0.045;

        const now = new Date();
        const info = getCelestialTimeInfo(overrideHourRef.current, now);
        const lunar = getRealLunarPhase(now);
        const { sunDir, moonDir } = computeCelestialVectors(info.hours, lunar.phase);
        const [ar, ag, ab] = getThemeRgb(themeVariantRef.current);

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

  // 2. 3D Z-WARP EMBERS + MOBILE 2D SUN-TO-MOON & HORROR DEATH NOTE CORRIDOR
  useEffect(() => {
    const fxCanvas = fxCanvasRef.current;
    if (!fxCanvas) return;
    const ctx = fxCanvas.getContext('2d');
    if (!ctx) return;

    const particleCount = isDesktop ? 56 : 34;
    const stars = Array.from({ length: particleCount }).map(() => ({
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 1.9,
      z: Math.random() * 0.95 + 0.05,
      speed: 0.22 + Math.random() * 0.34,
      size: 1.0 + Math.random() * 2.2,
      hue: Math.random(),
    }));

    // Glowing procedural constellations + horror wisps for Laptop Night sky
    const constellations = [
      {
        pts: [
          [0.14, 0.14], [0.19, 0.19], [0.24, 0.15], [0.22, 0.26], [0.16, 0.29], [0.14, 0.14],
        ],
        links: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 0]],
      },
      {
        pts: [
          [0.72, 0.10], [0.78, 0.14], [0.85, 0.12], [0.89, 0.20], [0.81, 0.23], [0.74, 0.21],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]],
      },
      {
        pts: [
          [0.44, 0.09], [0.49, 0.06], [0.54, 0.10], [0.51, 0.17], [0.46, 0.16],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 3]],
      },
    ];
    const horrorWisps = Array.from({ length: 14 }).map((_, i) => ({
      x: (i / 14) + Math.random() * 0.05,
      y: 0.18 + Math.random() * 0.34,
      r: 45 + Math.random() * 75,
      speed: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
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
    let lastFramePaintMs = 0;

    const drawFx = (nowMs: number) => {
      if (nowMs - lastFramePaintMs < 30) {
        rafId = window.requestAnimationFrame(drawFx);
        return;
      }
      lastFramePaintMs = nowMs;
      const dt = Math.min(0.06, (nowMs - lastMs) * 0.001);
      lastMs = nowMs;

      if (!document.hidden) {
        resizeFx();
        const w = fxCanvas.width;
        const h = fxCanvas.height;
        const cx = w * 0.5 + mouseCurrentRef.current.x * (isDesktop ? -32 : 0);
        const cy = h * 0.44 + mouseCurrentRef.current.y * (isDesktop ? -20 : 0);

        const now = new Date();
        const info = getCelestialTimeInfo(overrideHourRef.current, now);
        const lunar = getRealLunarPhase(now);
        const { sunDir, moonDir } = computeCelestialVectors(info.hours, lunar.phase);

        const variant = themeVariantRef.current;
        const isPink = variant === 'sakura_pink';
        const isCyan = variant === 'l_sapphire';
        const isGold = variant === 'kira_gold';

        const accentRgb = isPink
          ? '244, 114, 182'
          : isCyan
          ? '56, 189, 248'
          : isGold
          ? '251, 191, 36'
          : '239, 68, 68';

        ctx.clearRect(0, 0, w, h);

        // LAPTOP ENHANCEMENT: Bright Morning Sunbeam Motes OR Movie Horror Night (Constellations, Rolling Fog & Gothic Branch Framing)
        if (isDesktop && !useFallback2D) {
          const t = nowMs * 0.001;
          const parallaxX = mouseCurrentRef.current.x * -18;
          const parallaxY = mouseCurrentRef.current.y * -10;

          if (info.isDay) {
            for (let di = 0; di < 12; di++) {
              const mx = ((0.1 + di * 0.08 + Math.sin(t * 0.18 + di) * 0.03) % 1) * w;
              const my = ((0.65 - ((t * 0.025 + di * 0.17) % 0.6))) * h;
              const mg = ctx.createRadialGradient(mx, my, 1, mx, my, 18);
              mg.addColorStop(0, `rgba(255, 246, 214, ${0.42 + 0.18 * Math.sin(t * 2 + di)})`);
              mg.addColorStop(0.5, `rgba(${accentRgb}, 0.14)`);
              mg.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = mg;
              ctx.beginPath();
              ctx.arc(mx, my, 18, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            // Creeping horror mist tendrils & ghostly fog across night horizon
            for (let wi = 0; wi < horrorWisps.length; wi++) {
              const ws = horrorWisps[wi];
              const wx = ((ws.x + t * ws.speed) % 1.2 - 0.1) * w;
              const wy = ws.y * h + Math.sin(t * 0.7 + ws.phase) * 14;
              const wGrad = ctx.createRadialGradient(wx, wy, 2, wx, wy, ws.r);
              const isAccentWisp = wi % 2 === 0;
              wGrad.addColorStop(
                0,
                isAccentWisp
                  ? `rgba(${accentRgb}, ${0.12 + 0.06 * Math.sin(t + ws.phase)})`
                  : `rgba(205, 215, 238, ${0.06 + 0.03 * Math.cos(t + ws.phase)})`
              );
              wGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = wGrad;
              ctx.beginPath();
              ctx.arc(wx, wy, ws.r, 0, Math.PI * 2);
              ctx.fill();
            }

            // Glowing Star Constellations & Ethereal Connecting Beams
            for (let cIdx = 0; cIdx < constellations.length; cIdx++) {
              const con = constellations[cIdx];
              ctx.strokeStyle = `rgba(${accentRgb}, 0.34)`;
              ctx.lineWidth = 1.05;
              for (const [aIdx, bIdx] of con.links) {
                const p1 = con.pts[aIdx];
                const p2 = con.pts[bIdx];
                ctx.beginPath();
                ctx.moveTo(p1[0] * w + parallaxX, p1[1] * h + parallaxY);
                ctx.lineTo(p2[0] * w + parallaxX, p2[1] * h + parallaxY);
                ctx.stroke();
              }
              for (let sIdx = 0; sIdx < con.pts.length; sIdx++) {
                const pt = con.pts[sIdx];
                const sx = pt[0] * w + parallaxX;
                const sy = pt[1] * h + parallaxY;
                const pulse = 0.7 + 0.3 * Math.sin(t * 2.6 + cIdx * 1.7 + sIdx);
                const starGlow = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, 10);
                starGlow.addColorStop(0, `rgba(255, 250, 252, ${0.98 * pulse})`);
                starGlow.addColorStop(0.45, `rgba(${accentRgb}, ${0.52 * pulse})`);
                starGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = starGlow;
                ctx.beginPath();
                ctx.arc(sx, sy, 10, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            // Cinema-horror gothic gnarled tree silhouettes tucked softly at outer lower corners
            const sway = Math.sin(t * 0.65) * 4;
            ctx.save();
            ctx.strokeStyle = 'rgba(8, 3, 7, 0.68)';
            ctx.lineCap = 'round';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(-6, h);
            ctx.quadraticCurveTo(w * 0.04, h * 0.84, w * 0.075 + sway, h * 0.72);
            ctx.moveTo(w * 0.035 + sway * 0.4, h * 0.86);
            ctx.quadraticCurveTo(w * 0.08 + sway, h * 0.82, w * 0.12 + sway * 1.3, h * 0.78);
            ctx.moveTo(w + 6, h);
            ctx.quadraticCurveTo(w * 0.96, h * 0.83, w * 0.92 - sway, h * 0.71);
            ctx.moveTo(w * 0.965 - sway * 0.4, h * 0.85);
            ctx.quadraticCurveTo(w * 0.91 - sway, h * 0.80, w * 0.87 - sway * 1.3, h * 0.76);
            ctx.stroke();
            ctx.restore();
          }
        }

        if (!isDesktop || useFallback2D) {
          const t = nowMs * 0.001;
          const isNight = !info.isDay;
          const isMorning = info.hours >= 5.0 && info.hours < 12.25;
          const isTwilight = info.hours >= 16.25 && info.hours <= 19.8;

          const bgGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
          if (isMorning && !isDesktop) {
            // MOBILE MORNING: Bright warm radiant Orange / Tangerine sunrise theme!
            bgGrad.addColorStop(0, '#c2410c');
            bgGrad.addColorStop(0.45, '#f97316');
            bgGrad.addColorStop(1, '#fed7aa');
          } else if (info.isDay) {
            bgGrad.addColorStop(0, '#0c2d64');
            bgGrad.addColorStop(0.55, '#1d4ed8');
            bgGrad.addColorStop(1, '#60a5fa');
          } else if (isTwilight) {
            bgGrad.addColorStop(0, '#31081c');
            bgGrad.addColorStop(0.50, '#991b1b');
            bgGrad.addColorStop(1, '#f97316');
          } else if (!isDesktop) {
            // MOBILE NIGHT: High Red-to-Black ratio + brighter glowing crimson atmosphere!
            bgGrad.addColorStop(0, '#1e0209');
            bgGrad.addColorStop(0.44, '#780b1f');
            bgGrad.addColorStop(1, '#dc2626');
          } else {
            bgGrad.addColorStop(0, '#070104');
            bgGrad.addColorStop(0.60, '#2a040d');
            bgGrad.addColorStop(1, '#6b0a1c');
          }
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // Theme ambient sky crown wash so mobile & fallback users always feel the selected theme
          const themeCrown = ctx.createRadialGradient(w * 0.5, h * 0.16, 10, w * 0.5, h * 0.16, w * 0.75);
          themeCrown.addColorStop(0, `rgba(${accentRgb}, ${isNight ? 0.24 : 0.16})`);
          themeCrown.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = themeCrown;
          ctx.fillRect(0, 0, w, h * 0.55);

          // Mobile Morning Radiant Orange Sunburst Beams & Rising Golden Light Motes
          if (isMorning && !isDesktop) {
            ctx.save();
            ctx.translate(w * 0.5, h * 0.24);
            ctx.rotate(t * 0.12);
            for (let r = 0; r < 8; r++) {
              ctx.rotate((Math.PI * 2) / 8);
              const rayG = ctx.createLinearGradient(0, 0, 0, h * 0.50);
              rayG.addColorStop(0, 'rgba(255, 248, 220, 0.30)');
              rayG.addColorStop(1, 'rgba(251, 146, 60, 0)');
              ctx.fillStyle = rayG;
              ctx.beginPath();
              ctx.moveTo(-16, 0);
              ctx.lineTo(16, 0);
              ctx.lineTo(52, h * 0.50);
              ctx.lineTo(-52, h * 0.50);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();

            for (let dm = 0; dm < 8; dm++) {
              const mx = ((0.12 + dm * 0.11 + Math.sin(t * 0.4 + dm) * 0.04) % 1) * w;
              const my = ((0.52 - ((t * 0.045 + dm * 0.13) % 0.48))) * h;
              ctx.fillStyle = `rgba(255, 247, 224, ${0.42 + 0.25 * Math.sin(t * 2 + dm)})`;
              ctx.beginPath();
              ctx.arc(mx, my, 2.2 + (dm % 2), 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Compact Mobile Constellation + Crisp Twinkling Stars at Night
          if (isNight) {
            const mConPts: Array<[number, number]> = [
              [0.14, 0.13], [0.25, 0.09], [0.34, 0.15], [0.21, 0.20], [0.14, 0.13],
            ];
            ctx.strokeStyle = `rgba(${accentRgb}, 0.34)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let k = 0; k < mConPts.length; k++) {
              const sx = mConPts[k][0] * w;
              const sy = mConPts[k][1] * h;
              if (k === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.stroke();

            for (let k = 0; k < mConPts.length - 1; k++) {
              const sx = mConPts[k][0] * w;
              const sy = mConPts[k][1] * h;
              const pulse = 0.72 + 0.28 * Math.sin(t * 2.4 + k);
              const sg = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, 7);
              sg.addColorStop(0, `rgba(255, 248, 250, ${pulse})`);
              sg.addColorStop(0.5, `rgba(${accentRgb}, ${0.45 * pulse})`);
              sg.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = sg;
              ctx.beginPath();
              ctx.arc(sx, sy, 7, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Mobile Sun or Blood Moon shift
          if (sunDir[1] > -0.04) {
            const sx = w * (0.5 + sunDir[0] * 0.44);
            const sy = h * (0.48 - sunDir[1] * 0.55);
            const r = Math.min(w, h) * (isMorning && !isDesktop ? 0.08 : 0.058);
            const sg = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 4.5);
            sg.addColorStop(0, 'rgba(255, 252, 224, 0.98)');
            sg.addColorStop(0.35, isMorning ? 'rgba(251, 146, 60, 0.72)' : 'rgba(255, 200, 120, 0.5)');
            sg.addColorStop(1, 'rgba(255, 90, 20, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(sx, sy, r * 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
          if (moonDir[1] > -0.04) {
            const mx = w * (0.5 + moonDir[0] * 0.44);
            const my = h * (0.48 - moonDir[1] * 0.55);
            const mr = Math.min(w, h) * 0.068;
            const mg = ctx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 4.2);
            mg.addColorStop(0, isNight ? `rgba(${accentRgb}, 0.85)` : `rgba(${accentRgb}, 0.48)`);
            mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(mx, my, mr * 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = isNight ? '#ffe4e6' : '#f1f5f9';
            ctx.beginPath();
            ctx.arc(mx, my, mr, 0, Math.PI * 2);
            ctx.fill();
          }

          // Layered Realistic Shaded Storm / Sunlit Clouds + Occasional Horror Sheet Lightning
          const mobileLightning = Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 7.3) - 0.86) * 5.0;
          for (let c = 0; c < 5; c++) {
            const cyCloud = h * (0.10 + (c % 3) * 0.085);
            const cxCloud = ((w * 0.30 * c + t * (12 + c * 3.2)) % (w + 260)) - 130;
            if (isNight) {
              ctx.fillStyle = `rgba(${Math.round(92 + mobileLightning * 90)}, 14, 26, 0.78)`;
              ctx.strokeStyle = `rgba(${accentRgb}, ${0.28 + mobileLightning * 0.35})`;
              ctx.lineWidth = 1.2;
            } else if (isMorning && !isDesktop) {
              ctx.fillStyle = 'rgba(255, 244, 230, 0.44)';
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
              ctx.lineWidth = 1;
            } else {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
              ctx.strokeStyle = `rgba(${accentRgb}, 0.22)`;
              ctx.lineWidth = 1;
            }
            ctx.beginPath();
            ctx.ellipse(cxCloud, cyCloud, 112, 26, 0, 0, Math.PI * 2);
            ctx.ellipse(cxCloud + 42, cyCloud - 10, 68, 20, 0, 0, Math.PI * 2);
            ctx.ellipse(cxCloud - 44, cyCloud + 6, 62, 18, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // Mobile Shooting Meteor Shower Streaks
          for (let m = 0; m < 4; m++) {
            const period = 3.4 + m * 1.1;
            const phase = ((t * 0.95 + m * 1.8) % period) / period;
            if (phase < 0.42) {
              const pNorm = phase / 0.42;
              const startX = w * (0.15 + ((m * 0.23) % 0.65));
              const startY = h * (0.05 + (m % 2) * 0.08);
              const mx = startX + pNorm * w * 0.34;
              const my = startY + pNorm * h * 0.16;
              const tx = mx - w * 0.12;
              const ty = my - h * 0.055;
              const alpha = Math.sin(pNorm * Math.PI) * (isNight ? 0.96 : 0.65);
              const mg = ctx.createLinearGradient(tx, ty, mx, my);
              mg.addColorStop(0, 'rgba(0,0,0,0)');
              mg.addColorStop(
                0.7,
                isNight
                  ? `rgba(${accentRgb}, ${alpha * 0.85})`
                  : isMorning && !isDesktop
                  ? `rgba(251, 146, 60, ${alpha * 0.80})`
                  : `rgba(255, 225, 180, ${alpha * 0.62})`
              );
              mg.addColorStop(1, `rgba(255, 250, 245, ${alpha})`);
              ctx.strokeStyle = mg;
              ctx.lineWidth = 2.0;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(mx, my);
              ctx.stroke();
            }
          }

          // Horizon ground, drifting mist ribbon & corridor ribs
          const horizY = h * 0.48;
          ctx.fillStyle = isNight
            ? '#2f040d'
            : isMorning && !isDesktop
            ? '#9a3412'
            : '#0f2347';
          ctx.fillRect(0, horizY, w, h - horizY);

          if (isNight) {
            const mistRibbon = ctx.createLinearGradient(0, horizY - 18, 0, horizY + 26);
            mistRibbon.addColorStop(0, 'rgba(0,0,0,0)');
            mistRibbon.addColorStop(0.5, `rgba(${accentRgb}, 0.22)`);
            mistRibbon.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = mistRibbon;
            ctx.fillRect(0, horizY - 18, w, 44);
          }

          const numRibs = 12;
          ctx.strokeStyle = isNight
            ? `rgba(${accentRgb}, 0.56)`
            : isMorning && !isDesktop
            ? 'rgba(254, 215, 170, 0.58)'
            : `rgba(${accentRgb}, 0.42)`;
          ctx.lineWidth = 1.25;
          for (let i = 0; i < numRibs; i++) {
            const zNorm = ((i / numRibs) + (t * 0.42)) % 1.0;
            const perspY = horizY + Math.pow(zNorm, 2.35) * (h - horizY);
            const spread = 20 + Math.pow(zNorm, 1.8) * (w * 0.62);
            ctx.beginPath();
            ctx.moveTo(w * 0.5 - spread, perspY);
            ctx.lineTo(w * 0.5 + spread, perspY);
            ctx.stroke();

            if (i % 2 === 0) {
              const pHeight = 28 + Math.pow(zNorm, 1.65) * (h * 0.36);
              const pAlpha = Math.sin(zNorm * Math.PI) * 0.52;
              ctx.fillStyle = isNight
                ? `rgba(58, 6, 16, ${Math.max(0.28, pAlpha)})`
                : isMorning && !isDesktop
                ? `rgba(154, 52, 18, ${Math.max(0.25, pAlpha)})`
                : `rgba(12, 22, 46, ${Math.max(0.25, pAlpha)})`;
              ctx.fillRect(w * 0.5 - spread - 6, perspY - pHeight, 6, pHeight);
              ctx.fillRect(w * 0.5 + spread, perspY - pHeight, 6, pHeight);
            }
          }

          ctx.beginPath();
          ctx.moveTo(w * 0.5 - 16, horizY);
          ctx.lineTo(-w * 0.1, h);
          ctx.moveTo(w * 0.5 + 16, horizY);
          ctx.lineTo(w * 1.1, h);
          ctx.stroke();
        }

        // True Z-Warp Streaks Flying Past Camera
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
          const streakRgb =
            !isDesktop && info.hours >= 5.0 && info.hours < 12.25
              ? '251, 146, 60'
              : accentRgb;
          const colorStr =
            s.hue > 0.38 ? `rgba(${streakRgb}, ${depthAlpha})` : `rgba(255, 225, 232, ${depthAlpha * 0.85})`;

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
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#040104]"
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
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
          cinemaMode
            ? 'opacity-0'
            : themeVariant === 'sakura_pink'
            ? 'bg-gradient-to-b from-pink-950/15 via-transparent to-[#09020b]/30 opacity-100'
            : themeVariant === 'l_sapphire'
            ? 'bg-gradient-to-b from-sky-950/15 via-transparent to-[#040a16]/30 opacity-100'
            : themeVariant === 'kira_gold'
            ? 'bg-gradient-to-b from-amber-950/15 via-transparent to-[#0c0802]/30 opacity-100'
            : 'bg-gradient-to-b from-red-950/15 via-transparent to-[#080205]/30 opacity-100'
        }`}
      />
    </div>
  );
}
