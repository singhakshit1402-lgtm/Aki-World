'use client';

import React, { useMemo, useState } from 'react';

export type CampusBlockId = 'aryabhatta' | 'bhabha' | 'raman' | 'kc' | 'ramanujan';

interface VerifiedPhotoSpot {
  id: string;
  blockId: CampusBlockId;
  floorLabel: string;
  title: string;
  landmarkLine: string;
  plainDirections: string;
  people?: Array<{ name: string; role: string; plateSpot: string; askPrompt?: string }>;
  photos: Array<{ src: string; caption: string }>;
  copyText: string;
  keywords: string;
}

interface CampusBlockSimple {
  id: CampusBlockId;
  name: string;
  shortCode: string;
  positionLabel: string;
  badgeColor: string;
  activeBorder: string;
  shortTag: string;
  about: string;
  walkNoteFrom: Record<CampusBlockId | 'gate', string>;
  rooms: Array<{ code: string; title: string; where: string }>;
}

const VERIFIED_PHOTO_SPOTS: VerifiedPhotoSpot[] = [
  {
    id: 'kc3-physics-cabin',
    blockId: 'kc',
    floorLabel: 'KC Block • 3rd Floor',
    title: 'Shared Faculty Cabin (Nainsi Jain, Beena Srivastava, Shailja Varshney & Ashtha Goyal)',
    landmarkLine: 'Directly in front of Applied Physics Lab (KC-310)',
    plainDirections:
      'Go to Kalpana Chawla (KC) Block 3rd Floor and find Applied Physics Lab (KC-310). Look straight across the corridor — the brown frosted-glass PUSH door right opposite Physics Lab has all 4 blue nameplates.',
    people: [
      {
        name: 'Nainsi Jain',
        role: 'Asst. Prof, CSE',
        plateSpot: 'Top-Left nameplate',
        askPrompt: 'Where is Nainsi Jain maam cabin in KC Block 3rd floor?',
      },
      {
        name: 'Beena Srivastava',
        role: 'Faculty Member',
        plateSpot: 'Bottom-Left nameplate',
        askPrompt: 'Where is Beena Srivastava maam cabin in KC Block 3rd floor?',
      },
      {
        name: 'Shailja Varshney (SHV)',
        role: 'Asst. Prof • CSE-2 C++ (25CS101)',
        plateSpot: 'Top-Right nameplate',
        askPrompt: 'Shailja Varshney maam ke baare me batao aur unka cabin kahan hai?',
      },
      {
        name: 'Ashtha Goyal',
        role: 'Asst. Prof, CSE',
        plateSpot: 'Bottom-Right nameplate',
        askPrompt: 'Where is Ashtha Goyal maam cabin in KC Block 3rd floor?',
      },
    ],
    photos: [
      {
        src: '/cabins/kc3-physics-front.jpg',
        caption: 'KC 3rd Floor Cabin Door (Opp. Physics Lab)',
      },
    ],
    copyText:
      'Kalpana Chawla Block (KC), 3rd Floor — Directly in front of Applied Physics Lab (KC-310). Shared Door Nameplates: Nainsi Jain (Top-Left), Beena Srivastava (Bottom-Left), Shailja Varshney (Top-Right), Ashtha Goyal (Bottom-Right).',
    keywords: 'nainsi jain beena srivastava shailja varshney shv ashtha goyal physics lab kc-310 kc3 3rd floor c++',
  },
  {
    id: 'kc0-seep-ccpd',
    blockId: 'kc',
    floorLabel: 'KC Block • Ground Floor',
    title: 'SEEP Hall — Students Employability Enhancement Program',
    landmarkLine: 'In front of Centre for Career Planning & Development (CCPD)',
    plainDirections:
      'Walk onto the Ground Floor of Kalpana Chawla (KC) Block near the Centre for Career Planning & Development (CCPD). Right in front of CCPD, look for the wooden glass-panel door beside the big white ABES SEEP board on the wall.',
    photos: [
      {
        src: '/cabins/kc-ground-seep.jpg',
        caption: 'SEEP Door (Opp. CCPD, KC Ground Floor)',
      },
    ],
    copyText:
      'SEEP (Students Employability Enhancement Program) — Kalpana Chawla Block (KC), Ground Floor, directly in front of Centre for Career Planning & Development (CCPD).',
    keywords: 'seep ccpd centre for career planning development employability placement kc ground floor kc0',
  },
  {
    id: 'aryabhatta-1f-rahul',
    blockId: 'aryabhatta',
    floorLabel: 'Aryabhatta Block • 1st Floor',
    title: 'Rahul Singh Sir (RS) Cabin — Essentials of AI',
    landmarkLine: '1st Floor inside dotted double glass doors (near FIRE EXIT & waiting benches)',
    plainDirections:
      'Go to Aryabhatta Block (Top-Left behind Raman/KC) and take stairs/lift to the 1st Floor. Near the waiting chairs and wall TV, walk through the double black-framed dotted glass doors next to the green FIRE EXIT sign — Rahul Singh Sir’s wooden desk cubicle is inside.',
    people: [
      {
        name: 'Rahul Singh (RS)',
        role: 'Asst. Prof & CSE-2 Mentor-3 • Essentials of AI (25AI101)',
        plateSpot: 'Wooden desk cubicle inside hall',
        askPrompt: 'Mr. Rahul Singh sir ke baare me batao aur unka Aryabhatta cabin kahan hai?',
      },
    ],
    photos: [
      {
        src: '/cabins/aryabhatta-1f-door.jpg',
        caption: '1. Outside Door (1F Aryabhatta, near Fire Exit & Chairs)',
      },
      {
        src: '/cabins/aryabhatta-1f-rahul-desk.jpg',
        caption: '2. Inside Hall — Rahul Singh Desk Cabin',
      },
    ],
    copyText:
      'Rahul Singh Sir (RS) Cabin — Aryabhatta Block, 1st Floor (walk through the dotted glass double doors near the FIRE EXIT sign & waiting benches to the Rahul Singh wooden cubicle).',
    keywords: 'rahul singh rs essentials of ai cabin aryabhatta 1st floor fire exit mentor cse-2',
  },
];

const CAMPUS_BLOCKS: CampusBlockSimple[] = [
  {
    id: 'aryabhatta',
    name: 'Aryabhatta Block',
    shortCode: 'AB',
    positionLabel: 'Top-Left',
    badgeColor: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    activeBorder: 'border-sky-400 ring-2 ring-sky-400/35 bg-sky-950/35',
    shortTag: '1F Rahul Sir Cabin • Senior CSE/IT',
    about: 'Stands behind Raman & Kalpana Chawla on the back-left side. Houses senior CSE/IT classrooms, labs, and Rahul Singh Sir’s 1st Floor cabin.',
    walkNoteFrom: {
      gate: 'Walk past KC / Raman across the Central Lawn toward the back-left building.',
      kc: 'Step out to the back lawn and walk slightly North-West (~1.5 min).',
      raman: 'Walk straight behind Raman Block (~1 min).',
      ramanujan: 'Cross the Central Lawn diagonally toward the top-left (~2 min).',
      bhabha: 'Walk straight West along the rear walkway (~1 min).',
      aryabhatta: 'You are in Aryabhatta Block — take stairs/lift to the 1st Floor for Rahul Sir’s cabin.',
    },
    rooms: [
      { code: '1st Floor', title: 'Rahul Singh Sir (RS) Cabin', where: 'Inside dotted double glass doors near FIRE EXIT & benches' },
      { code: 'Upper Floors', title: 'Senior CSE / IT Classrooms & Labs', where: '2nd Year+ lectures & computing labs' },
    ],
  },
  {
    id: 'bhabha',
    name: 'Bhabha Block',
    shortCode: 'BH',
    positionLabel: 'Top-Right',
    badgeColor: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
    activeBorder: 'border-purple-400 ring-2 ring-purple-400/35 bg-purple-950/35',
    shortTag: 'BH-115 / BH-216 Electronics • Admin',
    about: 'Stands behind Kalpana Chawla & Ramanujan on the back-right side. Houses Administrative offices and Basic Electronics Labs.',
    walkNoteFrom: {
      gate: 'Walk through the Central Lawn toward the back-right building.',
      kc: 'Head out toward the back courtyard and walk North-East (~1.5 min).',
      ramanujan: 'Walk straight behind Ramanujan Block (~1 min).',
      aryabhatta: 'Walk straight East along the back path (~1 min).',
      raman: 'Cross the Central Lawn diagonally toward the top-right (~2 min).',
      bhabha: 'You are in Bhabha Block — check 1st/2nd floor for Electronics Labs.',
    },
    rooms: [
      { code: 'BH-115', title: 'Basic Electronics Lab (25EC151)', where: '1st Floor (Shahbaz Alam CSE-8 Lab)' },
      { code: 'BH-216', title: 'Basic Electronics Lab II (25EC151)', where: '2nd Floor ECE Hardware Lab' },
      { code: 'Ground / Offices', title: 'Administrative & Admissions Wing', where: 'Student inquiries & official desk work' },
    ],
  },
  {
    id: 'raman',
    name: 'Raman Block',
    shortCode: 'RM',
    positionLabel: 'Front-Left',
    badgeColor: 'bg-orange-500/20 text-orange-200 border-orange-400/40',
    activeBorder: 'border-orange-400 ring-2 ring-orange-400/35 bg-orange-950/35',
    shortTag: 'Left Wing (Beside KC)',
    about: 'Leftmost block in the front row, sitting directly beside Kalpana Chawla Block on its west side.',
    walkNoteFrom: {
      gate: 'Walk to the front-left academic wing beside Kalpana Chawla Block.',
      kc: 'Exit KC heading Left (West) along the front walkway (~40 steps).',
      ramanujan: 'Walk Left past KC Block along the front academic row (~1.5 min).',
      aryabhatta: 'Walk straight forward (South) from Aryabhatta (~1 min).',
      bhabha: 'Cross the lawn diagonally to the front-left (~2 min).',
      raman: 'You are in Raman Block — KC Block is directly to your right (East).',
    },
    rooms: [
      { code: 'West Wing', title: 'Academic Classrooms & Labs', where: 'Front-left building beside Kalpana Chawla Block' },
    ],
  },
  {
    id: 'kc',
    name: 'Kalpana Chawla Block (KC)',
    shortCode: 'KC',
    positionLabel: 'Front-Center ★',
    badgeColor: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
    activeBorder: 'border-emerald-400 ring-2 ring-emerald-400/45 bg-emerald-950/40',
    shortTag: 'CCPD/SEEP • Physics Lab Cabin • KCLG',
    about: 'Main center block between Raman (left) and Ramanujan (right). Houses CCPD & SEEP on Ground Floor, Physics Lab + 4-Teacher Cabin on 3rd Floor, and Web/Communication labs on Ground & 5th Floors.',
    walkNoteFrom: {
      gate: 'Walk straight to the center building in the front row.',
      ramanujan: 'Walk out of Ramanujan toward the Left (West, ~45m) straight into KC center entrance.',
      raman: 'Walk out of Raman toward the Right (East, ~45m) straight into KC entrance.',
      aryabhatta: 'Walk South-East across the Central Lawn (~1.5 min).',
      bhabha: 'Walk South-West across the Central Lawn (~1.5 min).',
      kc: 'You are inside KC Block! Ground: CCPD & SEEP • 3rd Floor: Physics Lab & 4-Teacher Cabin • 5th Floor: KC-509/510.',
    },
    rooms: [
      { code: 'Ground (Opp. CCPD)', title: 'SEEP Hall & Career Cell Area', where: 'Verified Photo Spot — wooden glass door right opposite CCPD' },
      { code: 'KCLG-03 to 06', title: 'C++ & Web Designing Ground Labs', where: 'Lower Ground Floor (CSE-2 Friday & CSE-8 Mon Coding Labs)' },
      { code: 'KC-310 (3rd Floor)', title: 'Applied Physics Lab & Opp. 4-Faculty Cabin', where: 'Verified Photo Spot — Nainsi Jain, Beena Srivastava, Shailja Varshney, Ashtha Goyal' },
      { code: 'KC-509 / KC-510', title: 'Web Workshop & Communication Lab', where: '5th Floor labs (Mr. Rohit Pratap & Dr. Shruti Singh)' },
    ],
  },
  {
    id: 'ramanujan',
    name: 'Ramanujan Block (RJ)',
    shortCode: 'RJ',
    positionLabel: 'Front-Right',
    badgeColor: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    activeBorder: 'border-amber-400 ring-2 ring-amber-400/35 bg-amber-950/35',
    shortTag: 'RJ-102 (CSE-2) • RJ-204 (CSE-8)',
    about: 'Rightmost block in the front row beside Kalpana Chawla Block. Main classroom building for CSE-2 (1st floor) and CSE-8 (2nd floor).',
    walkNoteFrom: {
      gate: 'Walk along the front row to the rightmost building.',
      kc: 'Exit KC heading Right (East, ~45m) directly into Ramanujan Block.',
      raman: 'Walk straight East past KC Block (~1.5 min).',
      bhabha: 'Walk straight forward (South) from Bhabha (~1 min).',
      aryabhatta: 'Cross the lawn diagonally to front-right (~2 min).',
      ramanujan: 'You are in Ramanujan Block — 1st Floor is RJ-101/102/106/109, 2nd Floor is RJ-204/205/207.',
    },
    rooms: [
      { code: 'RJ-Basement', title: 'Electrical BEE Lab & Mentor Room', where: 'Dr. Prerana Mohapatra (PRM), CSE-2 Wed Mentor counseling' },
      { code: 'RJ-101 / RJ-102', title: 'CSE-2 Main Lecture Halls', where: '1st Floor primary classrooms' },
      { code: 'RJ-106 & RJ-109', title: 'CSE-2 C++ Lab (SHV) & CAD Lab', where: '1st Floor labs' },
      { code: 'RJ-204 / 205 / 207', title: 'CSE-8 Lecture Classrooms', where: '2nd Floor classrooms' },
    ],
  },
];

export default function CabinNavigatorStudio({
  onAskAi,
  attachmentsSlot,
}: {
  onAskAi?: (prompt: string) => void;
  attachmentsSlot?: React.ReactNode;
}) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBlockId, setSelectedBlockId] = useState<CampusBlockId>('kc');
  const [originBlockId, setOriginBlockId] = useState<CampusBlockId | 'gate'>('gate');
  const [showAllPhotos, setShowAllPhotos] = useState<boolean>(true);
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; caption: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string>('');

  const selectedBlock = useMemo(
    () => CAMPUS_BLOCKS.find((b) => b.id === selectedBlockId) || CAMPUS_BLOCKS[3],
    [selectedBlockId]
  );

  const visibleSpots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return VERIFIED_PHOTO_SPOTS.filter((spot) =>
        `${spot.title} ${spot.landmarkLine} ${spot.plainDirections} ${spot.floorLabel} ${spot.keywords}`.toLowerCase().includes(q)
      );
    }
    if (showAllPhotos) return VERIFIED_PHOTO_SPOTS;
    return VERIFIED_PHOTO_SPOTS.filter((spot) => spot.blockId === selectedBlockId);
  }, [searchQuery, showAllPhotos, selectedBlockId]);

  const matchedBlocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return CAMPUS_BLOCKS.filter((blk) =>
      `${blk.name} ${blk.shortCode} ${blk.about} ${blk.rooms.map((r) => `${r.code} ${r.title} ${r.where}`).join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [searchQuery]);

  const copySpotText = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(''), 2000);
    } catch {}
  };

  const renderBlockCard = (blk: CampusBlockSimple) => {
    const active = selectedBlockId === blk.id;
    return (
      <button
        key={blk.id}
        type="button"
        data-testid={`map-block-${blk.id}`}
        onClick={() => {
          setSelectedBlockId(blk.id);
          setShowAllPhotos(false);
        }}
        className={`w-full text-left rounded-2xl p-3.5 border transition cursor-pointer flex flex-col justify-between gap-2 ${
          active
            ? blk.activeBorder
            : 'border-white/15 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/30'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${blk.badgeColor}`}>
            {blk.shortCode}
          </span>
          <span className="text-[10px] font-mono text-slate-300">{blk.positionLabel}</span>
        </div>
        <div>
          <div className="text-sm font-extrabold text-white leading-snug">{blk.name}</div>
          <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{blk.shortTag}</p>
        </div>
      </button>
    );
  };

  return (
    <div data-testid="cabin-navigator-studio" className="space-y-5 text-left">
      {/* 1. SIMPLE SEARCH BAR */}
      <div className="glossy-tile rounded-2xl border border-white/15 bg-black/60 backdrop-blur-md p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-white">Find Teacher Cabin, Lab, or Block</h2>
            <p className="text-xs text-slate-300">
              Simple campus guide with real door photos — tap any block or search by name.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setShowAllPhotos(true);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
              showAllPhotos && !searchQuery
                ? 'bg-emerald-500 text-black border-emerald-400'
                : 'bg-white/[0.07] text-slate-200 border-white/15 hover:bg-white/15'
            }`}
          >
            All Verified Photos ({VERIFIED_PHOTO_SPOTS.length})
          </button>
        </div>

        <div className="relative">
          <input
            type="text"
            data-testid="cabin-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search teacher or place (e.g. Rahul Singh, Shailja, Nainsi, SEEP, CCPD, Physics Lab)..."
            className="w-full bg-black/75 border border-white/15 focus:border-emerald-400 rounded-xl px-4 pr-9 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 2. EASY REAL-LIFE 5-BLOCK MAP (EXACT POSITIONS) */}
      <div className="glossy-tile rounded-2xl border border-white/15 bg-black/60 backdrop-blur-md p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-white">🗺️ Real-Life 5-Block Layout (Tap Any Block)</h3>
            <p className="text-[11px] text-slate-400">Arranged exactly as the buildings stand on campus</p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="simple-origin-select" className="text-[11px] text-slate-400">
              Walking from:
            </label>
            <select
              id="simple-origin-select"
              data-testid="cabin-origin-select"
              value={originBlockId}
              onChange={(e) => setOriginBlockId(e.target.value as CampusBlockId | 'gate')}
              className="bg-black/80 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-white outline-none cursor-pointer"
            >
              <option value="gate">Main Entry / Courtyard</option>
              <option value="ramanujan">Ramanujan Block (CSE-2 / CSE-8)</option>
              <option value="kc">Kalpana Chawla Block (KC)</option>
              <option value="raman">Raman Block</option>
              <option value="aryabhatta">Aryabhatta Block</option>
              <option value="bhabha">Bhabha Block</option>
            </select>
          </div>
        </div>

        {/* Back Row: Aryabhatta (Top-Left) | Bhabha (Top-Right) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
          {renderBlockCard(CAMPUS_BLOCKS[0])}
          {renderBlockCard(CAMPUS_BLOCKS[1])}
        </div>

        {/* Simple Courtyard Divider */}
        <div className="flex items-center gap-3 text-[11px] text-emerald-300/80 px-2">
          <div className="flex-1 h-px bg-emerald-400/25" />
          <span>🌿 Central Courtyard Walkway</span>
          <div className="flex-1 h-px bg-emerald-400/25" />
        </div>

        {/* Front Row: Raman (Left) | Kalpana Chawla (Center) | Ramanujan (Right) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {renderBlockCard(CAMPUS_BLOCKS[2])}
          {renderBlockCard(CAMPUS_BLOCKS[3])}
          {renderBlockCard(CAMPUS_BLOCKS[4])}
        </div>

        {/* Simple 1-line Selected Block Explanation & Rooms */}
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-extrabold text-white">{selectedBlock.name} — Inside &amp; Directions</h4>
            <span className="text-[11px] text-emerald-300 font-semibold">{selectedBlock.positionLabel}</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{selectedBlock.about}</p>
          <div className="rounded-lg bg-emerald-950/35 border border-emerald-400/30 px-3 py-2 text-xs text-emerald-100">
            <span className="font-bold">🚶‍♂️ How to reach:</span> {selectedBlock.walkNoteFrom[originBlockId]}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {selectedBlock.rooms.map((rm) => (
              <div key={rm.code} className="rounded-lg bg-black/45 border border-white/10 px-3 py-2">
                <div className="text-xs font-bold text-white">{rm.code} — {rm.title}</div>
                <div className="text-[11px] text-slate-300 mt-0.5">{rm.where}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matching Blocks when searching */}
      {searchQuery.trim() && matchedBlocks.length > 0 && visibleSpots.length === 0 && (
        <div data-testid="cabin-search-results" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {matchedBlocks.map((b) => (
            <button
              key={`match-${b.id}`}
              type="button"
              onClick={() => {
                setSelectedBlockId(b.id);
                setShowAllPhotos(false);
                setSearchQuery('');
              }}
              className="text-left p-3 rounded-xl bg-white/[0.05] hover:bg-emerald-500/20 border border-white/15 cursor-pointer"
            >
              <div className="text-xs font-bold text-white">{b.name}</div>
              <div className="text-[11px] text-slate-300">{b.shortTag}</div>
            </button>
          ))}
        </div>
      )}

      {/* 3. REAL PHOTO CABIN & LANDMARK CARDS (PLAIN ENGLISH) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-extrabold text-white">
            📸 Verified Cabin &amp; Door Photo Guides ({visibleSpots.length})
          </h3>
          {!showAllPhotos && !searchQuery && (
            <button
              type="button"
              onClick={() => setShowAllPhotos(true)}
              className="text-xs text-emerald-300 hover:text-emerald-200 underline cursor-pointer"
            >
              Show all verified photos
            </button>
          )}
        </div>

        {visibleSpots.length === 0 ? (
          <div className="glossy-tile rounded-2xl border border-white/10 p-5 text-center text-xs text-slate-300">
            No cabin photo matched &ldquo;{searchQuery}&rdquo; yet — check the block room directory above or ask ikA in chat!
          </div>
        ) : (
          <div className="space-y-4">
            {visibleSpots.map((spot) => (
              <div
                key={spot.id}
                data-testid={`cabin-spot-${spot.id}`}
                className="glossy-tile rounded-2xl border border-white/15 bg-black/65 backdrop-blur-md p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                      {spot.floorLabel}
                    </span>
                    <h4 className="text-base font-extrabold text-white mt-1.5">{spot.title}</h4>
                    <p className="text-xs font-semibold text-amber-200 mt-0.5">📍 {spot.landmarkLine}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copySpotText(spot.id, spot.copyText)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white cursor-pointer transition flex-shrink-0"
                  >
                    {copiedId === spot.id ? '✓ Copied' : '📋 Copy Location'}
                  </button>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed bg-white/[0.04] border border-white/10 rounded-xl p-3">
                  {spot.plainDirections}
                </p>

                {spot.people && spot.people.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {spot.people.map((person) => (
                      <div
                        key={person.name}
                        className="rounded-xl bg-[#163675]/25 border border-sky-400/30 px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-white truncate">{person.name}</div>
                          <div className="text-[10px] text-slate-300 truncate">{person.role} • {person.plateSpot}</div>
                        </div>
                        {onAskAi && person.askPrompt && (
                          <button
                            type="button"
                            onClick={() => onAskAi(person.askPrompt!)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-[10px] font-bold text-emerald-200 cursor-pointer flex-shrink-0"
                          >
                            Ask AI
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className={`grid gap-3 ${spot.photos.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-md'}`}>
                  {spot.photos.map((ph) => (
                    <button
                      key={ph.src}
                      type="button"
                      onClick={() => setZoomPhoto(ph)}
                      className="group relative rounded-xl overflow-hidden border border-white/15 bg-black text-left cursor-zoom-in"
                    >
                      <img
                        src={ph.src}
                        alt={ph.caption}
                        className="w-full h-56 sm:h-64 object-cover group-hover:scale-[1.02] transition duration-200"
                      />
                      <div className="inset-x-0 bottom-0 px-3 py-2 bg-black/80 text-[11px] font-semibold text-slate-100 flex items-center justify-between gap-2">
                        <span className="truncate">{ph.caption}</span>
                        <span className="text-[10px] text-emerald-300 flex-shrink-0">Tap to zoom</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. BOSS / COMMUNITY UPLOADED CABIN GUIDES */}
      {attachmentsSlot && (
        <div className="glossy-tile rounded-2xl border border-white/12 bg-black/55 backdrop-blur-md p-4 space-y-2">
          <div className="text-xs font-extrabold text-white">📁 Extra Uploaded Block Maps &amp; Photos</div>
          {attachmentsSlot}
        </div>
      )}

      {/* Simple Lightbox */}
      {zoomPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomPhoto(null)}
          className="fixed inset-0 z-[120] bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="max-w-2xl w-full space-y-3 text-center">
            <img
              src={zoomPhoto.src}
              alt={zoomPhoto.caption}
              className="w-full max-h-[80vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
            />
            <div className="flex items-center justify-between gap-3 px-1">
              <span className="text-xs text-slate-200 font-semibold text-left">{zoomPhoto.caption}</span>
              <button
                type="button"
                onClick={() => setZoomPhoto(null)}
                className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-extrabold cursor-pointer flex-shrink-0"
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
