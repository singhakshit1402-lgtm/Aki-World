'use client';

import React, { useMemo, useState } from 'react';

export type CampusBlockId = 'aryabhatta' | 'bhabha' | 'raman' | 'kc' | 'ramanujan';

export interface DoorFacultyProfile {
  id: string;
  name: string;
  shortCode?: string;
  side: 'left' | 'right';
  slot: 'top' | 'bottom';
  plateLabel: string;
  role: string;
  department: string;
  subjects?: string;
  roomRefs?: string;
  photoUrl?: string;
  vibeNote: string;
  askAiPrompt?: string;
}

export interface FloorRoomEntry {
  code: string;
  name: string;
  kind: 'cabin' | 'lab' | 'classroom' | 'office';
  details: string;
  highlighted?: boolean;
}

export interface CampusBlockInfo {
  id: CampusBlockId;
  name: string;
  shortCode: string;
  gridRole: string;
  accentHex: string;
  badgeClass: string;
  cardBorderClass: string;
  svgX: number;
  svgY: number;
  svgW: number;
  svgH: number;
  summary: string;
  floors: Array<{
    id: string;
    label: string;
    isSpotlight?: boolean;
    rooms: FloorRoomEntry[];
  }>;
}

const DOOR_FACULTY_PROFILES: DoorFacultyProfile[] = [
  {
    id: 'nainsi_jain',
    name: 'Nainsi Jain',
    side: 'left',
    slot: 'top',
    plateLabel: 'Top-Left Nameplate',
    role: 'Assistant Professor',
    department: 'Computer Science & Engineering (CSE)',
    subjects: 'CSE Core Computing & Lab Guidance',
    roomRefs: 'KC 3rd Floor Cabin (Opp. Physics Lab KC-310)',
    vibeNote: 'Located on the upper-left nameplate right next to the frosted-glass PUSH handle frame.',
    askAiPrompt: 'Where is Nainsi Jain maam cabin in ABES KC Block?',
  },
  {
    id: 'beena_srivastava',
    name: 'Beena Srivastava',
    side: 'left',
    slot: 'bottom',
    plateLabel: 'Bottom-Left Nameplate',
    role: 'Faculty Member',
    department: 'Academic Faculty Wing',
    subjects: 'Student Academic Mentoring & Course Guidance',
    roomRefs: 'KC 3rd Floor Cabin (Opp. Physics Lab KC-310)',
    vibeNote: 'Mounted directly below Nainsi Jain on the left wall beside the door PUSH handle.',
    askAiPrompt: 'Where is Beena Srivastava maam cabin in KC 3rd floor?',
  },
  {
    id: 'shailja_varshney',
    name: 'Shailja Varshney',
    shortCode: 'SHV',
    side: 'right',
    slot: 'top',
    plateLabel: 'Top-Right Nameplate',
    role: 'Assistant Professor • CSE-2 Faculty',
    department: 'Computer Science & Engineering (CSE)',
    subjects: 'Programming in C++ [25CS101 / 25CS102] & C++ Lab [25CS151 in RJ-106]',
    roomRefs: 'KC 3rd Floor Cabin (Opp. KC-310) • Lectures in RJ-101 / RJ-102',
    photoUrl: '/shailja1.jpeg',
    vibeNote:
      'M.Tech CSE (AMU, 8.8 CGPA). Best time to visit her KC 3rd Floor cabin: right after CSE-2 C++ theory (Mon/Wed/Thu/Fri) or post RJ-106 lab evaluations.',
    askAiPrompt: 'Shailja Varshney maam ke baare me batao aur unka cabin kahan hai?',
  },
  {
    id: 'ashtha_goyal',
    name: 'Ashtha Goyal',
    side: 'right',
    slot: 'bottom',
    plateLabel: 'Bottom-Right Nameplate',
    role: 'Assistant Professor',
    department: 'Computer Science & Engineering (CSE)',
    subjects: 'CSE Computing Courses & Practical Assessment Guidance',
    roomRefs: 'KC 3rd Floor Cabin (Opp. Physics Lab KC-310)',
    vibeNote: 'Mounted on the lower-right nameplate right below Shailja Varshney.',
    askAiPrompt: 'Where is Ashtha Goyal maam cabin in KC Block 3rd floor?',
  },
];

const CAMPUS_BLOCKS: CampusBlockInfo[] = [
  {
    id: 'aryabhatta',
    name: 'Aryabhatta Block',
    shortCode: 'AB',
    gridRole: 'Top-Left Block (North-West)',
    accentHex: '#38bdf8',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    cardBorderClass: 'border-sky-400/45',
    svgX: 95,
    svgY: 36,
    svgW: 215,
    svgH: 94,
    summary:
      'Upper-year CSE & IT classrooms, coding project labs, and seminar rooms sitting in the top-left (north-west) behind Raman and Kalpana Chawla Block.',
    floors: [
      {
        id: 'AB-ALL',
        label: 'Academic Floors & Labs',
        rooms: [
          {
            code: 'AB-CSE',
            name: 'Senior CSE / IT Classrooms & Labs',
            kind: 'classroom',
            details: '2nd year+ computing lecture rooms, project viva zones & departmental computer centers.',
          },
          {
            code: 'AB-WALK',
            name: 'Connector Walkway to KC',
            kind: 'office',
            details: 'Exit south-east across the Central Courtyard (~1.5 min walk) straight into Kalpana Chawla Block.',
          },
        ],
      },
    ],
  },
  {
    id: 'bhabha',
    name: 'Bhabha Block',
    shortCode: 'BH',
    gridRole: 'Top-Right Block (North-East)',
    accentHex: '#c084fc',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
    cardBorderClass: 'border-purple-400/45',
    svgX: 450,
    svgY: 36,
    svgW: 215,
    svgH: 94,
    summary:
      'Administrative & core electronics wing located top-right (north-east), housing Admissions, key offices, and Basic Electronics Engineering labs.',
    floors: [
      {
        id: 'BH-1F',
        label: '1st Floor',
        rooms: [
          {
            code: 'BH-115',
            name: 'Basic Electronics Lab (25EC151)',
            kind: 'lab',
            details: 'Hardware CROs, PN-junction diode setups & digital electronics kits (Shahbaz Alam CSE-8 Lab).',
          },
        ],
      },
      {
        id: 'BH-2F',
        label: '2nd Floor',
        rooms: [
          {
            code: 'BH-216',
            name: 'Basic Electronics Lab II (25EC151)',
            kind: 'lab',
            details: 'Breadboard testing & Op-Amp lab sessions for 1st-year batches.',
          },
        ],
      },
    ],
  },
  {
    id: 'raman',
    name: 'Raman Block',
    shortCode: 'RM',
    gridRole: 'Bottom-Left Wing (West of KC)',
    accentHex: '#fb923c',
    badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/40',
    cardBorderClass: 'border-orange-400/45',
    svgX: 28,
    svgY: 256,
    svgW: 185,
    svgH: 96,
    summary:
      'Leftmost academic block along the front academic line, directly beside Kalpana Chawla Block on the west side.',
    floors: [
      {
        id: 'RM-GEN',
        label: 'West Wing Directory',
        rooms: [
          {
            code: 'RM-WING',
            name: 'C.V. Raman Academic Wing',
            kind: 'classroom',
            details: 'Walk east ~45m right onto the central walkway to enter Kalpana Chawla (KC) main block.',
          },
        ],
      },
    ],
  },
  {
    id: 'kc',
    name: 'Kalpana Chawla Block',
    shortCode: 'KC',
    gridRole: 'Bottom-Center Hub (Verified Photo)',
    accentHex: '#10b981',
    badgeClass: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
    cardBorderClass: 'border-emerald-400/60',
    svgX: 255,
    svgY: 248,
    svgW: 250,
    svgH: 108,
    summary:
      'Central 1st-Year & CCPD Landmark Block sitting right between Raman Block (left) and Ramanujan Block (right). Features Ground Coding Labs, 3rd Floor Physics Lab + 4-Faculty Cabin right opposite it, and 5th Floor Skills/Web Labs.',
    floors: [
      {
        id: 'KC-3F',
        label: '3rd Floor ★ Verified Cabin',
        isSpotlight: true,
        rooms: [
          {
            code: 'KC-3F CABIN',
            name: 'Shared 4-Faculty Cabin (Opp. Physics Lab)',
            kind: 'cabin',
            details: 'Nainsi Jain • Beena Srivastava • Shailja Varshney (SHV) • Ashtha Goyal — frosted glass PUSH door directly in front of Physics Lab!',
            highlighted: true,
          },
          {
            code: 'KC-310',
            name: 'Applied Physics Lab (25AS151)',
            kind: 'lab',
            details: 'Dr. Kartika Maheshwari (KM) & Prof. Satyendra Kumar (SK) — CSE-2 Physics Lab Mon P-VIII/IX directly facing the shared cabin.',
            highlighted: true,
          },
        ],
      },
      {
        id: 'KC-LG',
        label: 'Lower Ground (KCLG)',
        rooms: [
          {
            code: 'KCLG-03 / 04',
            name: 'Web Designing Workshop I (25VA151)',
            kind: 'lab',
            details: 'CSE-2 Friday Web Design Lab (Mr. Shivam Mittal G1 / Mr. Suryakant G2).',
          },
          {
            code: 'KCLG-05 / 06',
            name: 'C++ Programming Labs (25CS151)',
            kind: 'lab',
            details: 'Ground computer labs for 1st-year coding practice & evaluations.',
          },
        ],
      },
      {
        id: 'KC-5F',
        label: '5th Floor',
        rooms: [
          {
            code: 'KC-509',
            name: 'Web Designing Computer Lab (25VA151)',
            kind: 'lab',
            details: 'HTML/CSS/JS lab guided by Mr. Rohit Pratap Singh (RPS).',
          },
          {
            code: 'KC-510',
            name: 'Professional Communication Lab (25HU151)',
            kind: 'lab',
            details: 'Soft skills, GD & speech lab sessions (Dr. Shruti Singh).',
          },
        ],
      },
    ],
  },
  {
    id: 'ramanujan',
    name: 'Ramanujan Block',
    shortCode: 'RJ',
    gridRole: 'Bottom-Right Block (East of KC)',
    accentHex: '#f59e0b',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    cardBorderClass: 'border-amber-400/45',
    svgX: 547,
    svgY: 256,
    svgW: 185,
    svgH: 96,
    summary:
      '1st-Year lecture hub positioned on the right (east) flank beside Kalpana Chawla Block. Houses CSE-2 (RJ-102), CSE-8 (RJ-204), C++ Lab, CAD Lab, and Basement BEE Lab.',
    floors: [
      {
        id: 'RJ-BASE',
        label: 'Basement',
        rooms: [
          {
            code: 'RJ-Basement',
            name: 'BEE Lab (25EL151) & Mentor-Mentee Room',
            kind: 'lab',
            details: 'Dr. Prerana Mohapatra (PRM), DPK & CSE-2 Wednesday Afternoon counseling.',
          },
        ],
      },
      {
        id: 'RJ-1F',
        label: '1st Floor (CSE-2)',
        rooms: [
          {
            code: 'RJ-102 / RJ-101',
            name: 'CSE-2 Main Theory Classrooms',
            kind: 'classroom',
            details: 'Primary CSE-2 lectures (AI, Physics, Maths FLAS, BEE, C++, EVS, Web Design).',
          },
          {
            code: 'RJ-106',
            name: 'CSE-2 C++ Coding Lab (25CS151)',
            kind: 'lab',
            details: 'Ms. Shailja Varshney (SHV) C++ practical lab — Tuesday P-VI/VII.',
          },
          {
            code: 'RJ-109',
            name: 'CAD Lab (25ME152)',
            kind: 'lab',
            details: 'Engineering Graphics & AutoCAD lab (Thursday P-III/IV).',
          },
        ],
      },
      {
        id: 'RJ-2F',
        label: '2nd Floor (CSE-8)',
        rooms: [
          {
            code: 'RJ-204 / 205 / 207',
            name: 'CSE-8 Lecture Classrooms',
            kind: 'classroom',
            details: 'CSE-8 lectures & mentor-mentee sessions (MYK, BP, SA, AV, SRS, SSH).',
          },
        ],
      },
    ],
  },
];

type RouteOriginId = 'courtyard' | CampusBlockId;

const ORIGIN_OPTIONS: Array<{ id: RouteOriginId; label: string; short: string; x: number; y: number }> = [
  { id: 'ramanujan', label: 'Ramanujan Block (RJ-102 CSE-2 / RJ-204)', short: 'RJ Block', x: 639, y: 304 },
  { id: 'courtyard', label: 'Central Courtyard / Campus Walkway', short: 'Courtyard', x: 380, y: 186 },
  { id: 'aryabhatta', label: 'Aryabhatta Block (Top-Left)', short: 'Aryabhatta', x: 202, y: 83 },
  { id: 'bhabha', label: 'Bhabha Block (Top-Right)', short: 'Bhabha', x: 557, y: 83 },
  { id: 'raman', label: 'Raman Block (Bottom-Left)', short: 'Raman', x: 120, y: 304 },
  { id: 'kc', label: 'Kalpana Chawla (KC) Ground Lobby', short: 'KC Lobby', x: 380, y: 356 },
];

function buildWalkingGuide(origin: RouteOriginId, destBlockId: CampusBlockId): {
  eta: string;
  svgPath: string;
  steps: string[];
} {
  const destBlock = CAMPUS_BLOCKS.find((b) => b.id === destBlockId) || CAMPUS_BLOCKS[3];
  const dx = destBlock.svgX + destBlock.svgW / 2;
  const dy = destBlock.svgY + destBlock.svgH / 2;
  const origObj = ORIGIN_OPTIONS.find((o) => o.id === origin) || ORIGIN_OPTIONS[0];
  const hubX = 380;
  const hubY = 186;

  // Compute polyline through Central Courtyard when crossing rows or directly along front promenade
  const sameBottomRow =
    (origin === 'raman' || origin === 'kc' || origin === 'ramanujan') &&
    (destBlockId === 'raman' || destBlockId === 'kc' || destBlockId === 'ramanujan');

  const svgPath =
    origin === destBlockId && origin !== 'kc'
      ? `M ${origObj.x} ${origObj.y} L ${dx} ${dy - 20}`
      : origin === 'kc' && destBlockId === 'kc'
      ? `M 380 356 L 380 302`
      : sameBottomRow
      ? `M ${origObj.x} ${origObj.y} L ${dx} ${dy}`
      : `M ${origObj.x} ${origObj.y} L ${hubX} ${hubY} L ${dx} ${dy}`;

  if (destBlockId === 'kc') {
    const firstStepByOrigin: Record<RouteOriginId, { eta: string; first: string }> = {
      ramanujan: {
        eta: '~2 min walk (RJ → KC 3F)',
        first: 'Exit Ramanujan Block main entrance and walk West (~45m) directly toward the central Kalpana Chawla Block right next door.',
      },
      aryabhatta: {
        eta: '~2.5 min walk (AB → KC 3F)',
        first: 'Step out of Aryabhatta Block heading South-East across the Central Courtyard toward the center-front Kalpana Chawla Block.',
      },
      bhabha: {
        eta: '~2.5 min walk (BH → KC 3F)',
        first: 'Exit Bhabha Block walking South-West across the Central Courtyard toward Kalpana Chawla Block in the center.',
      },
      raman: {
        eta: '~2 min walk (RM → KC 3F)',
        first: 'Walk East (~40m) along the front academic walkway straight into Kalpana Chawla Block (center building).',
      },
      courtyard: {
        eta: '~1.5 min walk (Courtyard → KC 3F)',
        first: 'Walk South from the Central Courtyard into the main entrance of Kalpana Chawla (KC) Block.',
      },
      kc: {
        eta: '~45 sec (KC Lobby → KC 3F)',
        first: 'You are already inside Kalpana Chawla (KC) Block at the ground/lobby level.',
      },
    };
    const info = firstStepByOrigin[origin];
    return {
      eta: info.eta,
      svgPath,
      steps: [
        info.first,
        'Take the KC central stairs or elevator straight up to the 3rd Floor.',
        'Locate KC-310 Applied Physics Lab along the 3rd Floor hallway.',
        'Stop directly IN FRONT OF Physics Lab — look for the wooden-framed frosted-glass PUSH door with 4 blue plates: Nainsi Jain, Beena Srivastava, Shailja Varshney & Ashtha Goyal!',
      ],
    };
  }

  return {
    eta: origin === destBlockId ? 'Already in Block' : '~1.5–2 min walk',
    svgPath,
    steps: [
      `Start from ${origObj.label}.`,
      sameBottomRow
        ? `Follow the main front academic corridor directly to ${destBlock.name} (${destBlock.shortCode}).`
        : `Cross the Central Courtyard (${destBlock.gridRole.includes('Top') ? 'heading North' : 'heading South'}) straight to ${destBlock.name}.`,
      `Check the floor directory cards below for verified rooms & labs inside ${destBlock.name}.`,
    ],
  };
}

export default function CabinNavigatorStudio({
  onAskAi,
  attachmentsSlot,
}: {
  onAskAi?: (prompt: string) => void;
  attachmentsSlot?: React.ReactNode;
}) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBlockId, setSelectedBlockId] = useState<CampusBlockId>('kc');
  const [originId, setOriginId] = useState<RouteOriginId>('ramanujan');
  const [selectedKcFloor, setSelectedKcFloor] = useState<string>('KC-3F');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>('shailja_varshney');
  const [doorViewMode, setDoorViewMode] = useState<'split' | 'blueprint' | 'photo'>('split');
  const [isPhotoZoomed, setIsPhotoZoomed] = useState<boolean>(false);
  const [copiedMsg, setCopiedMsg] = useState<string>('');

  const selectedBlock = useMemo(
    () => CAMPUS_BLOCKS.find((b) => b.id === selectedBlockId) || CAMPUS_BLOCKS[3],
    [selectedBlockId]
  );

  const selectedFaculty = useMemo(
    () => DOOR_FACULTY_PROFILES.find((f) => f.id === selectedFacultyId) || DOOR_FACULTY_PROFILES[2],
    [selectedFacultyId]
  );

  const walkingGuide = useMemo(
    () => buildWalkingGuide(originId, selectedBlockId),
    [originId, selectedBlockId]
  );

  // Unified search across 4 verified KC-3F cabin faculty + all rooms + all 5 blocks
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      id: string;
      title: string;
      subtitle: string;
      badge: string;
      onSelect: () => void;
    }> = [];

    for (const f of DOOR_FACULTY_PROFILES) {
      const hay = `${f.name} ${f.shortCode || ''} ${f.department} ${f.subjects || ''} kc-310 physics lab cabin`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `fac-${f.id}`,
          title: `${f.name}${f.shortCode ? ` (${f.shortCode})` : ''}`,
          subtitle: `KC 3rd Floor • Opp. Physics Lab (KC-310) • ${f.plateLabel}`,
          badge: 'KC 3F Cabin',
          onSelect: () => {
            setSelectedBlockId('kc');
            setSelectedKcFloor('KC-3F');
            setSelectedFacultyId(f.id);
          },
        });
      }
    }

    for (const blk of CAMPUS_BLOCKS) {
      const blkHay = `${blk.name} ${blk.shortCode} ${blk.gridRole} ${blk.summary}`.toLowerCase();
      if (blkHay.includes(q)) {
        results.push({
          id: `blk-${blk.id}`,
          title: `${blk.name} (${blk.shortCode})`,
          subtitle: blk.gridRole,
          badge: 'Block',
          onSelect: () => {
            setSelectedBlockId(blk.id);
            if (blk.id === 'kc') setSelectedKcFloor('KC-3F');
          },
        });
      }
      for (const fl of blk.floors) {
        for (const rm of fl.rooms) {
          const rmHay = `${rm.code} ${rm.name} ${rm.details} ${blk.name}`.toLowerCase();
          if (rmHay.includes(q)) {
            results.push({
              id: `rm-${blk.id}-${rm.code}`,
              title: `${rm.code} — ${rm.name}`,
              subtitle: `${blk.name} • ${fl.label}`,
              badge: rm.kind.toUpperCase(),
              onSelect: () => {
                setSelectedBlockId(blk.id);
                if (blk.id === 'kc') setSelectedKcFloor(fl.id);
              },
            });
          }
        }
      }
    }

    return results.slice(0, 8);
  }, [searchQuery]);

  const handleCopyLocation = async (customText?: string) => {
    const text =
      customText ||
      `ABES Campus Cabin Guide • Kalpana Chawla Block (KC), 3rd Floor — Directly in front of Applied Physics Lab (KC-310). Shared Frosted-Glass Door (PUSH) Nameplates: Top-Left: Nainsi Jain | Bottom-Left: Beena Srivastava | Top-Right: Shailja Varshney (SHV) | Bottom-Right: Ashtha Goyal.`;
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedMsg('Copied cabin directions!');
      window.setTimeout(() => setCopiedMsg(''), 2200);
    } catch {}
  };

  const leftPlates = DOOR_FACULTY_PROFILES.filter((f) => f.side === 'left');
  const rightPlates = DOOR_FACULTY_PROFILES.filter((f) => f.side === 'right');

  return (
    <div data-testid="cabin-navigator-studio" className="space-y-6 text-left">
      {/* 1. HERO SEARCH + QUICK SPOTLIGHTS */}
      <div className="glossy-tile rounded-2xl border border-emerald-400/25 bg-black/60 backdrop-blur-md p-4 sm:p-5 space-y-3.5 shadow-[0_12px_36px_-12px_rgba(16,185,129,0.25)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              🧭 Live 5-Block Campus &amp; KC 3F Explorer
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-white mt-1 tracking-tight">
              Find Any Block, Lab, or Faculty Cabin in Seconds
            </h2>
          </div>
          {copiedMsg && (
            <span className="px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[11px] font-bold text-emerald-200 animate-in fade-in">
              ✓ {copiedMsg}
            </span>
          )}
        </div>

        <div className="relative">
          <input
            type="text"
            data-testid="cabin-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search teacher, room or block (e.g. Shailja Varshney, Nainsi Jain, Physics Lab, KC-310, RJ-102)..."
            className="w-full bg-black/70 border border-white/15 focus:border-emerald-400 rounded-xl px-4 pr-9 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 outline-none transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear cabin search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {searchMatches.length > 0 && (
          <div data-testid="cabin-search-results" className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {searchMatches.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  m.onSelect();
                  setSearchQuery('');
                }}
                className="text-left p-2.5 rounded-xl bg-white/[0.05] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/50 flex items-center justify-between gap-2 cursor-pointer transition"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{m.title}</div>
                  <div className="text-[10px] text-slate-300 truncate">{m.subtitle}</div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-[9px] font-mono text-emerald-200 flex-shrink-0">
                  {m.badge}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Quick Jump Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            data-testid="quick-jump-kc3-cabin"
            onClick={() => {
              setSelectedBlockId('kc');
              setSelectedKcFloor('KC-3F');
            }}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
              selectedBlockId === 'kc' && selectedKcFloor === 'KC-3F'
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 shadow-[0_0_14px_-4px_rgba(16,185,129,0.7)]'
                : 'bg-white/[0.05] border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            🚪 KC 3F Shared Cabin (4 Faculty)
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedBlockId('kc');
              setSelectedKcFloor('KC-3F');
            }}
            className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/[0.05] hover:bg-white/10 border border-white/15 text-slate-200 cursor-pointer transition"
          >
            🔬 Physics Lab (KC-310)
          </button>
          <button
            type="button"
            onClick={() => setSelectedBlockId('ramanujan')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
              selectedBlockId === 'ramanujan'
                ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                : 'bg-white/[0.05] border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            🏫 CSE-2 &amp; CSE-8 (Ramanujan)
          </button>
          <button
            type="button"
            onClick={() => setSelectedBlockId('bhabha')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
              selectedBlockId === 'bhabha'
                ? 'bg-purple-500/25 border-purple-400 text-purple-100'
                : 'bg-white/[0.05] border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            ⚡ Bhabha (BH-115 / 216)
          </button>
        </div>
      </div>

      {/* 2. INTERACTIVE REAL-LIFE 5-BLOCK CAMPUS MAP + WALKING ROUTE FINDER */}
      <div className="glossy-tile rounded-2xl border border-white/15 bg-black/65 backdrop-blur-md p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
              <span>🗺️</span> Interactive 5-Block Campus Orientation Map
            </h3>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Tap any block to inspect floors &amp; labs, or pick where you are standing for live walking directions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="cabin-origin-select" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
              From:
            </label>
            <select
              id="cabin-origin-select"
              data-testid="cabin-origin-select"
              value={originId}
              onChange={(e) => setOriginId(e.target.value as RouteOriginId)}
              className="bg-black/80 border border-white/20 focus:border-emerald-400 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none cursor-pointer max-w-[230px]"
            >
              {ORIGIN_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SVG Architectural 5-Block Map Matching Exact Spatial Coordinates */}
        <div className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-slate-950/90 via-[#070b14] to-black/95 p-2 sm:p-3 overflow-hidden">
          <svg
            viewBox="0 0 760 400"
            className="w-full h-auto select-none"
            role="img"
            aria-label="ABES Campus 5-Block Map showing Aryabhatta, Bhabha, Raman, Kalpana Chawla and Ramanujan Blocks"
          >
            <defs>
              <pattern id="campusGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              </pattern>
              <filter id="glowSoft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            <rect x="0" y="0" width="760" height="400" rx="16" fill="url(#campusGrid)" />

            {/* Compass & North/South Markers */}
            <g transform="translate(705, 36)">
              <circle cx="0" cy="0" r="18" fill="rgba(15,23,42,0.85)" stroke="rgba(255,255,255,0.2)" />
              <text x="0" y="-4" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold">
                N
              </text>
              <text x="0" y="9" textAnchor="middle" fill="#94a3b8" fontSize="8">
                ↑
              </text>
            </g>

            {/* Pedestrian Walkways Connecting the 5 Blocks */}
            <path
              d="M 202 130 L 380 186 M 557 130 L 380 186 M 120 256 L 202 130 M 639 256 L 557 130 M 213 304 L 255 304 M 505 304 L 547 304 M 380 186 L 380 248 M 310 83 L 450 83"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />

            {/* Central Courtyard Plaza */}
            <g
              onClick={() => setOriginId('courtyard')}
              className="cursor-pointer"
            >
              <ellipse
                cx="380"
                cy="186"
                rx="88"
                ry="28"
                fill={originId === 'courtyard' ? 'rgba(16,185,129,0.2)' : 'rgba(16,185,129,0.08)'}
                stroke={originId === 'courtyard' ? '#34d399' : 'rgba(16,185,129,0.3)'}
                strokeDasharray="4 4"
              />
              <text x="380" y="183" textAnchor="middle" fill="#a7f3d0" fontSize="10.5" fontWeight="700">
                🌿 Central Lawn &amp; Walkway
              </text>
              <text x="380" y="197" textAnchor="middle" fill="#6ee7b7" fontSize="8.5">
                {originId === 'courtyard' ? '📍 Start Point' : 'All-Block Junction'}
              </text>
            </g>

            {/* Front Promenade Label */}
            <text x="380" y="384" textAnchor="middle" fill="#64748b" fontSize="10" letterSpacing="2">
              ─── FRONT ACADEMIC PROMENADE (RAMAN • KALPANA CHAWLA • RAMANUJAN) ───
            </text>

            {/* Animated Active Route */}
            <path
              d={walkingGuide.svgPath}
              fill="none"
              stroke="#34d399"
              strokeWidth="3.5"
              strokeDasharray="8 6"
              strokeLinecap="round"
              filter="url(#glowSoft)"
            >
              <animate attributeName="stroke-dashoffset" from="28" to="0" dur="1.1s" repeatCount="indefinite" />
            </path>

            {/* Start Beacon */}
            {(() => {
              const o = ORIGIN_OPTIONS.find((x) => x.id === originId);
              if (!o) return null;
              return (
                <g transform={`translate(${o.x}, ${o.y - 12})`} pointerEvents="none">
                  <rect x="-28" y="-14" width="56" height="16" rx="8" fill="#0ea5e9" />
                  <text x="0" y="-3" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">
                    YOU ARE HERE
                  </text>
                </g>
              );
            })()}

            {/* All 5 Campus Blocks */}
            {CAMPUS_BLOCKS.map((blk) => {
              const isSelected = blk.id === selectedBlockId;
              const isKc = blk.id === 'kc';
              return (
                <g
                  key={blk.id}
                  data-testid={`map-block-${blk.id}`}
                  onClick={() => setSelectedBlockId(blk.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={blk.svgX}
                    y={blk.svgY}
                    width={blk.svgW}
                    height={blk.svgH}
                    rx="14"
                    fill={isSelected ? 'rgba(15,23,42,0.96)' : 'rgba(15,23,42,0.78)'}
                    stroke={isSelected ? blk.accentHex : 'rgba(255,255,255,0.18)'}
                    strokeWidth={isSelected ? 2.8 : 1.3}
                    filter={isSelected ? 'url(#glowSoft)' : undefined}
                  />
                  {/* Block Code Pill */}
                  <rect
                    x={blk.svgX + 12}
                    y={blk.svgY + 11}
                    width="34"
                    height="18"
                    rx="6"
                    fill={blk.accentHex}
                    fillOpacity="0.22"
                    stroke={blk.accentHex}
                    strokeOpacity="0.65"
                  />
                  <text
                    x={blk.svgX + 29}
                    y={blk.svgY + 23.5}
                    textAnchor="middle"
                    fill={blk.accentHex}
                    fontSize="10"
                    fontWeight="800"
                  >
                    {blk.shortCode}
                  </text>

                  {/* Top-right Tag */}
                  <text
                    x={blk.svgX + blk.svgW - 12}
                    y={blk.svgY + 23}
                    textAnchor="end"
                    fill={isKc ? '#34d399' : '#94a3b8'}
                    fontSize="9"
                    fontWeight="700"
                  >
                    {isKc ? '★ 3F VERIFIED PHOTO' : blk.gridRole.split(' ')[0].toUpperCase()}
                  </text>

                  {/* Block Title */}
                  <text
                    x={blk.svgX + blk.svgW / 2}
                    y={blk.svgY + 52}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={isKc ? '14' : '13'}
                    fontWeight="800"
                  >
                    {blk.name}
                  </text>

                  {/* Block Key Highlight */}
                  <text
                    x={blk.svgX + blk.svgW / 2}
                    y={blk.svgY + 71}
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="9.5"
                  >
                    {blk.id === 'aryabhatta'
                      ? 'Upper CSE / IT & Project Labs'
                      : blk.id === 'bhabha'
                      ? 'Admin • BH-115 / 216 ECE Labs'
                      : blk.id === 'raman'
                      ? 'West Academic Wing'
                      : blk.id === 'kc'
                      ? '3F Physics Lab + 4-Teacher Cabin'
                      : 'RJ-102 (CSE-2) • RJ-204 (CSE-8)'}
                  </text>

                  {isKc && (
                    <text
                      x={blk.svgX + blk.svgW / 2}
                      y={blk.svgY + 88}
                      textAnchor="middle"
                      fill="#6ee7b7"
                      fontSize="8.8"
                      fontWeight="700"
                    >
                      KCLG Coding • 3F Physics • 5F Skills • CCPD
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Turn-by-Turn Walking Directions Strip */}
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-950/20 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-emerald-200 flex items-center gap-1.5">
              <span>🚶‍♂️</span>
              <span>
                Route to {selectedBlock.name}
                {selectedBlockId === 'kc' ? ' (3rd Floor • Opposite Physics Lab)' : ''}
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-mono text-emerald-200">
              {walkingGuide.eta}
            </span>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {walkingGuide.steps.map((st, idx) => (
              <li
                key={`step-${idx}`}
                className="flex items-start gap-2 rounded-lg bg-black/45 border border-white/[0.08] px-2.5 py-2 text-[11px] text-slate-200 leading-relaxed"
              >
                <span className="w-5 h-5 rounded-full bg-emerald-500/25 border border-emerald-400/45 text-emerald-200 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{st}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* 3. KC 3RD FLOOR FEATURED INTERACTIVE CORRIDOR + 4-PLATE CABIN DOOR EXPLORER */}
      {selectedBlockId === 'kc' && selectedKcFloor === 'KC-3F' && (
        <div
          data-testid="kc3-physics-cabin-explorer"
          className="glossy-tile rounded-2xl border border-emerald-400/40 bg-black/70 backdrop-blur-md p-4 sm:p-5 space-y-4 shadow-[0_16px_42px_-16px_rgba(16,185,129,0.35)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                📍 Verified Real Photo Spot • Kalpana Chawla 3rd Floor
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-white mt-1">
                Shared 4-Faculty Cabin — Directly In Front of Physics Lab (KC-310)
              </h3>
            </div>

            {/* Mode Switcher: Interactive + Real Photo / Blueprint Only / Photo Only */}
            <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1 border border-white/10">
              {(['split', 'blueprint', 'photo'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDoorViewMode(m)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition ${
                    doorViewMode === m ? 'bg-emerald-500 text-black' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {m === 'split' ? 'Split View' : m === 'blueprint' ? 'Door Map' : 'Real Photo'}
                </button>
              ))}
            </div>
          </div>

          {/* 3rd Floor Hallway Orientation Banner */}
          <div className="rounded-xl border border-cyan-400/30 bg-gradient-to-r from-cyan-950/35 via-slate-900/80 to-emerald-950/35 p-3 space-y-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center text-center">
              <div className="rounded-lg bg-cyan-500/15 border border-cyan-400/35 px-3 py-2">
                <div className="text-[10px] font-mono uppercase text-cyan-300">North Side of Hallway</div>
                <div className="text-xs font-extrabold text-white mt-0.5">🔬 KC-310 Applied Physics Lab</div>
                <div className="text-[10px] text-cyan-100/80">Dr. Kartika M. (KM) • Prof. Satyendra (SK)</div>
              </div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-300">
                <span className="hidden md:inline">⇅ Stand at Physics Lab Door &amp; Look Directly Across Hallway ⇅</span>
                <span className="md:hidden">↕️ Look Straight Across Corridor ↕️</span>
              </div>
              <div className="rounded-lg bg-emerald-500/15 border border-emerald-400/45 px-3 py-2">
                <div className="text-[10px] font-mono uppercase text-emerald-300">Directly In Front (Opposite Door)</div>
                <div className="text-xs font-extrabold text-white mt-0.5">🚪 Frosted-Glass Faculty Cabin</div>
                <div className="text-[10px] text-emerald-100/80">4 Blue &amp; White Nameplates (PUSH Handle Left)</div>
              </div>
            </div>
          </div>

          {/* Interactive Door Replica + Real Photo Side-by-Side */}
          <div className={`grid gap-4 ${doorViewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
            {/* Interactive Tactile 4-Plate Door Diagram */}
            {(doorViewMode === 'split' || doorViewMode === 'blueprint') && (
              <div className={`${doorViewMode === 'split' ? 'lg:col-span-7' : ''} space-y-3`}>
                <div className="rounded-2xl border border-white/15 bg-gradient-to-b from-slate-200/10 via-stone-200/5 to-stone-900/50 p-4 sm:p-5 relative overflow-hidden">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-300 mb-3 text-center">
                    👆 Tap Any Blue Nameplate on the Door to View Teacher &amp; Subject Info
                  </div>

                  {/* Wall & Top Transom Glass Matching Real Door */}
                  <div className="mx-auto max-w-md flex flex-col items-center">
                    {/* Top Transom Window */}
                    <div className="w-44 sm:w-52 h-8 border-2 border-slate-400/50 bg-sky-100/10 rounded-t-sm grid grid-cols-2">
                      <div className="border-r border-slate-400/40" />
                      <div />
                    </div>

                    {/* Door + Mounted Left & Right Blue Nameplates */}
                    <div className="w-full flex items-start justify-center gap-1.5 sm:gap-2.5">
                      {/* Left 2 Blue Nameplates */}
                      <div className="flex flex-col gap-1.5 pt-2 w-[31%] max-w-[138px]">
                        {leftPlates.map((fac) => {
                          const active = selectedFacultyId === fac.id;
                          return (
                            <button
                              key={fac.id}
                              type="button"
                              data-testid={`door-plate-${fac.id}`}
                              onClick={() => setSelectedFacultyId(fac.id)}
                              className={`w-full px-2 py-1.5 rounded bg-[#163675] border-2 text-center transition cursor-pointer shadow ${
                                active
                                  ? 'border-emerald-300 ring-2 ring-emerald-400/60 scale-[1.04]'
                                  : 'border-slate-200/80 hover:border-amber-300 opacity-90 hover:opacity-100'
                              }`}
                            >
                              <span className="block text-[10px] sm:text-[11px] font-bold text-white leading-tight truncate">
                                {fac.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Wooden Frosted-Glass PUSH Door */}
                      <div className="w-36 sm:w-44 h-52 sm:h-56 rounded-t-sm border-[6px] border-[#5c2c16] bg-gradient-to-b from-slate-100/80 via-slate-200/65 to-slate-300/75 shadow-xl relative flex items-center justify-center overflow-hidden">
                        {/* Horizontal Frosted Glass Stripes */}
                        <div className="absolute inset-2 flex flex-col justify-between opacity-40 pointer-events-none">
                          {Array.from({ length: 14 }).map((_, i) => (
                            <div key={i} className="h-[2px] w-full bg-white" />
                          ))}
                        </div>
                        {/* Green Vertical PUSH Badge & Metallic Handle on Left */}
                        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                          <span className="px-1 py-0.5 bg-emerald-700 border border-emerald-300/60 text-[7px] font-black leading-none text-white rounded-sm tracking-tighter text-center">
                            P
                            <br />
                            U
                            <br />
                            S
                            <br />H
                          </span>
                          <div className="w-1.5 h-10 rounded-full bg-gradient-to-b from-slate-200 via-slate-400 to-slate-500 border border-slate-600 shadow" />
                        </div>
                        <span className="relative z-10 px-2 py-0.5 rounded bg-black/50 text-[9px] font-bold text-white">
                          Shared Cabin
                        </span>
                      </div>

                      {/* Right 2 Blue Nameplates */}
                      <div className="flex flex-col gap-1.5 pt-2 w-[31%] max-w-[138px]">
                        {rightPlates.map((fac) => {
                          const active = selectedFacultyId === fac.id;
                          return (
                            <button
                              key={fac.id}
                              type="button"
                              data-testid={`door-plate-${fac.id}`}
                              onClick={() => setSelectedFacultyId(fac.id)}
                              className={`w-full px-2 py-1.5 rounded bg-[#163675] border-2 text-center transition cursor-pointer shadow ${
                                active
                                  ? 'border-emerald-300 ring-2 ring-emerald-400/60 scale-[1.04]'
                                  : 'border-slate-200/80 hover:border-amber-300 opacity-90 hover:opacity-100'
                              }`}
                            >
                              <span className="block text-[10px] sm:text-[11px] font-bold text-white leading-tight truncate">
                                {fac.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Selected Nameplate Detail Card */}
                <div
                  data-testid="selected-faculty-cabin-card"
                  className="rounded-xl border border-emerald-400/35 bg-white/[0.04] p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {selectedFaculty.photoUrl ? (
                        <img
                          src={selectedFaculty.photoUrl}
                          alt={selectedFaculty.name}
                          className="w-12 h-12 rounded-xl object-cover border border-emerald-400/50 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#163675] to-emerald-800 border border-white/20 flex items-center justify-center text-sm font-black text-white flex-shrink-0">
                          {selectedFaculty.name
                            .split(' ')
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="text-sm font-extrabold text-white">{selectedFaculty.name}</h4>
                          {selectedFaculty.shortCode && (
                            <span className="px-1.5 py-0.5 rounded bg-purple-500/25 border border-purple-400/40 text-[10px] font-mono text-purple-200">
                              {selectedFaculty.shortCode}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-emerald-300 font-medium">{selectedFaculty.role}</p>
                        <p className="text-[10px] text-slate-400">{selectedFaculty.plateLabel}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 flex-shrink-0">
                      KC 3F
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-200">
                    {selectedFaculty.subjects && (
                      <div>
                        <span className="text-slate-400 font-semibold">Subjects / Focus:</span> {selectedFaculty.subjects}
                      </div>
                    )}
                    <div>
                      <span className="text-slate-400 font-semibold">Door Tip:</span> {selectedFaculty.vibeNote}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyLocation(
                          `${selectedFaculty.name}${selectedFaculty.shortCode ? ` (${selectedFaculty.shortCode})` : ''} Cabin — Kalpana Chawla Block (KC), 3rd Floor, Directly in front of Physics Lab (KC-310) [${selectedFaculty.plateLabel}].`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white cursor-pointer transition"
                    >
                      📋 Copy Cabin Info
                    </button>
                    {onAskAi && selectedFaculty.askAiPrompt && (
                      <button
                        type="button"
                        onClick={() => onAskAi(selectedFaculty.askAiPrompt!)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 cursor-pointer transition"
                      >
                        🤖 Ask ikA AI About {selectedFaculty.name.split(' ')[0]}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Real Verified Door Photo */}
            {(doorViewMode === 'split' || doorViewMode === 'photo') && (
              <div className={`${doorViewMode === 'split' ? 'lg:col-span-5' : ''} flex flex-col justify-between gap-2.5`}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsPhotoZoomed(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setIsPhotoZoomed(true);
                  }}
                  className="group relative rounded-2xl overflow-hidden border border-white/15 bg-black cursor-zoom-in shadow-xl"
                >
                  <img
                    src="/cabins/kc3-physics-front.jpg"
                    alt="Real photo of KC 3rd Floor cabin door opposite Physics Lab showing Nainsi Jain, Beena Srivastava, Shailja Varshney, Ashtha Goyal"
                    className="w-full h-72 sm:h-80 object-cover group-hover:scale-[1.02] transition duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 space-y-0.5">
                    <div className="text-xs font-extrabold text-white flex items-center justify-between">
                      <span>📸 Real Hallway Reference</span>
                      <span className="text-[10px] font-mono text-emerald-300 bg-black/60 px-2 py-0.5 rounded-full border border-emerald-400/40">
                        Tap to Zoom 🔍
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300">
                      KC 3rd Floor • Opp. Physics Lab — Brown half-tiles, PUSH door &amp; 4 blue plates.
                    </p>
                  </div>
                </div>

                {/* All 4 Faculty Quick Chips */}
                <div className="grid grid-cols-2 gap-1.5">
                  {DOOR_FACULTY_PROFILES.map((fac) => (
                    <button
                      key={`chip-${fac.id}`}
                      type="button"
                      onClick={() => setSelectedFacultyId(fac.id)}
                      className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition ${
                        selectedFacultyId === fac.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-white'
                          : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-[11px] font-bold truncate">{fac.name}</div>
                      <div className="text-[9px] text-slate-400 truncate">{fac.plateLabel}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. ALL-5-BLOCKS FLOOR & ROOM DIRECTORY */}
      <div className="glossy-tile rounded-2xl border border-white/15 bg-black/60 backdrop-blur-md p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${selectedBlock.badgeClass}`}>
              {selectedBlock.shortCode} • {selectedBlock.gridRole}
            </span>
            <h3 className="text-base font-extrabold text-white mt-1">{selectedBlock.name} Directory</h3>
          </div>
          <div className="flex flex-wrap gap-1">
            {CAMPUS_BLOCKS.map((blk) => (
              <button
                key={`pill-${blk.id}`}
                type="button"
                onClick={() => setSelectedBlockId(blk.id)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition ${
                  blk.id === selectedBlockId
                    ? `${blk.badgeClass}`
                    : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {blk.shortCode}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{selectedBlock.summary}</p>

        {/* Floor Switcher when selectedBlock is KC */}
        {selectedBlockId === 'kc' && (
          <div className="flex flex-wrap gap-1.5">
            {selectedBlock.floors.map((fl) => (
              <button
                key={fl.id}
                type="button"
                onClick={() => setSelectedKcFloor(fl.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition ${
                  selectedKcFloor === fl.id
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : 'bg-white/[0.05] border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {fl.label}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {selectedBlock.floors
            .filter((fl) => selectedBlockId !== 'kc' || fl.id === selectedKcFloor)
            .map((fl) => (
              <div key={fl.id} className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{fl.label}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {fl.rooms.map((rm) => (
                    <div
                      key={rm.code}
                      className={`rounded-xl p-3 border space-y-1 ${
                        rm.highlighted
                          ? 'bg-emerald-950/25 border-emerald-400/45'
                          : 'bg-white/[0.04] border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-white">{rm.code}</span>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[9px] font-mono uppercase text-slate-300">
                          {rm.kind}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-emerald-200">{rm.name}</div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{rm.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* 5. COMMUNITY / BOSS CABIN FLOOR GUIDE ATTACHMENTS */}
      {attachmentsSlot && (
        <div className="glossy-tile rounded-2xl border border-white/12 bg-black/55 backdrop-blur-md p-4 sm:p-5 space-y-2">
          <div className="text-xs font-extrabold text-white">📸 Uploaded Cabin Door Photos &amp; Block Maps</div>
          <p className="text-[11px] text-slate-400">
            More verified floor maps and cabin door photos uploaded for Aryabhatta, Bhabha, Raman, KC, or Ramanujan appear automatically below.
          </p>
          {attachmentsSlot}
        </div>
      )}

      {/* Fullscreen Lightbox for Real KC 3F Door Photo */}
      {isPhotoZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsPhotoZoomed(false)}
          className="fixed inset-0 z-[120] bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-2xl w-full space-y-3 text-center">
            <img
              src="/cabins/kc3-physics-front.jpg"
              alt="Full photo of KC 3rd Floor cabin door opposite Physics Lab"
              className="w-full max-h-[80vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-xs text-slate-200 font-semibold">
                KC 3rd Floor (In Front of Physics Lab) • Left: Nainsi Jain, Beena Srivastava | Right: Shailja Varshney, Ashtha Goyal
              </span>
              <button
                type="button"
                onClick={() => setIsPhotoZoomed(false)}
                className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-extrabold cursor-pointer"
              >
                Close ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
