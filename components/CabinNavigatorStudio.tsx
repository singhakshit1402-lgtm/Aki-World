'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { closeNavLayer, useNavBackLayer } from '@/lib/navStack';

export type CampusBlockId = 'aryabhatta' | 'bhabha' | 'raman' | 'kc' | 'ramanujan';

interface VerifiedTeacherCabinCard {
  id: string;
  blockId: CampusBlockId;
  teacherTitle: string;
  subjectRole: string;
  floorLabel: string;
  landmarkLine: string;
  plainDirections: string;
  sharedDoorNote?: string;
  photos: Array<{ src: string; caption: string }>;
  copyText: string;
  askPrompt: string;
  keywords: string;
}

interface RemainingTeacherNote {
  name: string;
  shortCode: string;
  subject: string;
  knownRoomHint: string;
  askPrompt: string;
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

const VERIFIED_TEACHER_CABINS: VerifiedTeacherCabinCard[] = [
  {
    id: 'prerna-mohapatra',
    blockId: 'aryabhatta',
    teacherTitle: 'Dr. Prerana Mohapatra (PRM)',
    subjectRole: 'Electrical Engg. (25EL101) • CSE-2 Class Mentor-1',
    floorLabel: 'Aryabhatta Block • 3rd Floor',
    landmarkLine: 'Department of Electrical & Electronic Engineering (near FIRE EXIT & Notice Board)',
    plainDirections:
      'Go up to the 3rd Floor of Aryabhatta Block. Look for the Department of Electrical & Electronic Engineering board, green FIRE EXIT sign & wall TV — walk through the glass doorway to Dr. Prerana Mohapatra’s wooden cubicle desk inside.',
    photos: [
      {
        src: '/cabins/aryabhatta-3f-eee-door.jpg',
        caption: '1. Outside 3F Hallway (EEE Dept Board & FIRE EXIT Door)',
      },
      {
        src: '/cabins/aryabhatta-3f-prerna-desk.jpg',
        caption: '2. Inside Cubicle — Dr. Prerana Mohapatra Desk',
      },
    ],
    copyText:
      'Dr. Prerana Mohapatra (PRM) Cabin — Aryabhatta Block, 3rd Floor (Department of Electrical & Electronic Engineering wing, glass doorway near FIRE EXIT & notice board).',
    askPrompt: 'Dr. Prerana Mohapatra mam ka cabin kahan hai?',
    keywords: 'prerna prerana mohapatra prm electrical bee eee aryabhatta aryabhata 3rd floor mentor',
  },
  {
    id: 'rahul-singh',
    blockId: 'aryabhatta',
    teacherTitle: 'Mr. Rahul Singh (RS)',
    subjectRole: 'Essentials of AI (25AI101) • CSE-2 Class Mentor-3',
    floorLabel: 'Aryabhatta Block • 1st Floor',
    landmarkLine: 'Inside dotted double glass doors (near FIRE EXIT & waiting benches)',
    plainDirections:
      'Go to the 1st Floor of Aryabhatta Block. Walk past the waiting chairs and black wall TV toward the double dotted glass doors next to the green FIRE EXIT sign — Rahul Singh Sir’s wooden desk cubicle is inside.',
    photos: [
      {
        src: '/cabins/aryabhatta-1f-door.jpg',
        caption: '1. Outside 1F Door (near FIRE EXIT & Waiting Benches)',
      },
      {
        src: '/cabins/aryabhatta-1f-rahul-desk.jpg',
        caption: '2. Inside Cubicle — Rahul Singh Desk',
      },
    ],
    copyText:
      'Mr. Rahul Singh (RS) Cabin — Aryabhatta Block, 1st Floor (dotted double glass doors near FIRE EXIT sign & waiting benches).',
    askPrompt: 'Mr. Rahul Singh sir ke baare me batao aur unka cabin kahan hai?',
    keywords: 'rahul singh rs ai essentials aryabhatta aryabhata 1st floor fire exit mentor',
  },
  {
    id: 'shailja-varshney',
    blockId: 'kc',
    teacherTitle: 'Ms. Shailja Varshney (SHV)',
    subjectRole: 'Programming in C++ (25CS101) & C++ Lab (RJ-106)',
    floorLabel: 'Kalpana Chawla (KC) Block • 3rd Floor',
    landmarkLine: 'Directly in front of Applied Physics Lab (KC-310)',
    plainDirections:
      'Go up to the 3rd Floor of Kalpana Chawla (KC) Block and reach Applied Physics Lab (KC-310). Look directly across the hallway — the frosted-glass PUSH door right in front of Physics Lab has 4 blue nameplates, with Shailja Varshney on the Top-Right.',
    sharedDoorNote:
      'Shared door with Nainsi Jain (Top-Left), Beena Srivastava (Bottom-Left) & Ashtha Goyal (Bottom-Right).',
    photos: [
      {
        src: '/cabins/kc3-physics-front.jpg',
        caption: 'KC 3rd Floor Cabin Door (Directly in Front of Physics Lab)',
      },
    ],
    copyText:
      'Ms. Shailja Varshney (SHV) Cabin — Kalpana Chawla (KC) Block, 3rd Floor, directly in front of Physics Lab (KC-310). Top-Right nameplate (shared door with Nainsi Jain, Beena Srivastava & Ashtha Goyal).',
    askPrompt: 'Shailja Varshney maam ke baare me batao aur unka cabin kahan hai?',
    keywords: 'shailja varshney shv c++ nainsi jain beena srivastava ashtha goyal kc 3rd floor physics lab kc-310',
  },
  {
    id: 'shreya-sahini',
    blockId: 'kc',
    teacherTitle: 'Ms. Shreya Sahani / Shreya Sahini (SYS)',
    subjectRole: 'Web Designing / WebD (25VA151 • KCLG-04)',
    floorLabel: 'Kalpana Chawla (KC) Block • Ground Floor',
    landmarkLine: 'In front of Centre for Career Planning & Development (CCPD) — SEEP Door',
    plainDirections:
      'Walk onto the Ground Floor of Kalpana Chawla (KC) Block near the Centre for Career Planning & Development (CCPD). Right in front of CCPD, look for the wooden glass-panel doorway beside the big white ABES SEEP (Students Employability Enhancement Program) wall board — Ms. Shreya Sahini’s WebD cabin is inside.',
    photos: [
      {
        src: '/cabins/kc-ground-shreya-webd.jpg',
        caption: 'KC Ground Floor — Ms. Shreya Sahani (WebD) Cabin Opp. CCPD (SEEP Door)',
      },
    ],
    copyText:
      'Ms. Shreya Sahani / Shreya Sahini (SYS • WebD 25VA151) Cabin — Kalpana Chawla (KC) Block, Ground Floor, directly in front of Centre for Career Planning & Development (CCPD) at the SEEP doorway.',
    askPrompt: 'Shreya Sahani mam WebD ka cabin kahan hai?',
    keywords: 'shreya sahani sahini sys webd web designing workshop 25va151 kclg-04 ccpd seep kc ground floor',
  },
];

const OTHER_OUR_TEACHERS: RemainingTeacherNote[] = [
  {
    name: 'Dr. Kartika Maheshwari (KM)',
    shortCode: 'KM',
    subject: 'Applied Physics (25AS101)',
    knownRoomHint: 'Physics Lab KC-310 (KC 3F Mon P8–P9) • Cabin photo adding soon',
    askPrompt: 'Prof. Kartika Maheshwari ke baare me batao',
  },
  {
    name: 'Prof. Vimal Srivastava (VSV)',
    shortCode: 'VSV',
    subject: 'Maths / FLAS (25AS102)',
    knownRoomHint: 'Lectures in RJ-102 / RJ-101 • Cabin photo adding soon',
    askPrompt: 'Prof. Vimal Srivastava ke baare me batao',
  },
  {
    name: 'Dr. Divyanshi Sharma (DSH)',
    shortCode: 'DSH',
    subject: 'EVS (25AS103) • CSE-2 Mentor-2',
    knownRoomHint: 'RJ-102 & Wed Mentor-Mentee • Cabin photo adding soon',
    askPrompt: 'Dr. Divyanshi Sharma ke baare me batao',
  },
  {
    name: 'Mr. Shivam Mittal (SHM)',
    shortCode: 'SHM',
    subject: 'Web Designing Workshop (25VA151)',
    knownRoomHint: 'Web Design Lab KCLG-03 (KC Ground) • Cabin photo adding soon',
    askPrompt: 'Prof. Shivam Mittal ke baare me batao',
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
    shortTag: '3F Prerana Ma’am • 1F Rahul Sir',
    about: 'Stands behind Raman & Kalpana Chawla on the back-left side. Houses Dr. Prerana Mohapatra’s cabin on 3rd Floor (EEE Dept) and Mr. Rahul Singh’s cabin on 1st Floor.',
    walkNoteFrom: {
      gate: 'Walk past KC / Raman across the Central Lawn toward the back-left building.',
      kc: 'Step out toward the back lawn and walk slightly North-West (~1.5 min).',
      raman: 'Walk straight behind Raman Block (~1 min).',
      ramanujan: 'Cross the Central Lawn diagonally toward the top-left (~2 min).',
      bhabha: 'Walk straight West along the rear walkway (~1 min).',
      aryabhatta: 'You are in Aryabhatta Block — 1st Floor = Rahul Sir • 3rd Floor = Dr. Prerana Mohapatra.',
    },
    rooms: [
      { code: '3rd Floor', title: 'Dr. Prerana Mohapatra (PRM) Cabin', where: 'EEE Dept wing beside FIRE EXIT & Notice Board' },
      { code: '1st Floor', title: 'Mr. Rahul Singh (RS) Cabin', where: 'Dotted glass double doors near FIRE EXIT & benches' },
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
      kc: 'Head toward the back courtyard and walk North-East (~1.5 min).',
      ramanujan: 'Walk straight behind Ramanujan Block (~1 min).',
      aryabhatta: 'Walk straight East along the back path (~1 min).',
      raman: 'Cross the Central Lawn diagonally toward the top-right (~2 min).',
      bhabha: 'You are in Bhabha Block — check 1st/2nd floor for Electronics Labs.',
    },
    rooms: [
      { code: 'BH-115 / BH-216', title: 'Basic Electronics Labs (25EC151)', where: '1st & 2nd Floor ECE Hardware Labs' },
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
    shortTag: 'GF Shreya Ma’am WebD • 3F Shailja Ma’am',
    about: 'Main center block between Raman (left) and Ramanujan (right). Houses Ms. Shreya Sahani (WebD) on Ground Floor opposite CCPD (SEEP door), KCLG coding labs, and Shailja Varshney Ma’am’s 3rd Floor Cabin opposite Physics Lab (KC-310).',
    walkNoteFrom: {
      gate: 'Walk straight to the center building in the front row.',
      ramanujan: 'Exit Ramanujan heading Left (West, ~45m) straight into KC center entrance.',
      raman: 'Exit Raman heading Right (East, ~45m) straight into KC entrance.',
      aryabhatta: 'Walk South-East across the Central Lawn (~1.5 min).',
      bhabha: 'Walk South-West across the Central Lawn (~1.5 min).',
      kc: 'You are inside KC Block! Ground: Shreya Ma’am (Opp. CCPD) & KCLG Labs • 3rd Floor: Physics Lab & Shailja Ma’am Cabin • 5th Floor: KC-509/510.',
    },
    rooms: [
      { code: 'KC-310 (3rd Floor)', title: 'Physics Lab & Shailja Ma’am Cabin Opp. Door', where: 'Shared door: Nainsi Jain, Beena Srivastava, Shailja Varshney, Ashtha Goyal' },
      { code: 'Ground (Opp. CCPD)', title: 'Ms. Shreya Sahani (WebD) Cabin & SEEP Door', where: 'In front of CCPD — wooden glass door with SEEP sign' },
      { code: 'KCLG-03 to 06', title: 'C++ & Web Designing Ground Labs', where: 'Lower Ground Floor (Web Design 25VA151 & C++ Lab)' },
      { code: 'KC-509 / KC-510', title: 'Web Workshop & Communication Lab', where: '5th Floor labs' },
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
    about: 'Rightmost block in the front row beside Kalpana Chawla Block. Main lecture building for CSE-2 (1st floor) and CSE-8 (2nd floor).',
    walkNoteFrom: {
      gate: 'Walk along the front row to the rightmost building.',
      kc: 'Exit KC heading Right (East, ~45m) directly into Ramanujan Block.',
      raman: 'Walk straight East past KC Block (~1.5 min).',
      bhabha: 'Walk straight forward (South) from Bhabha (~1 min).',
      aryabhatta: 'Cross the lawn diagonally to front-right (~2 min).',
      ramanujan: 'You are in Ramanujan Block — 1st Floor is RJ-101/102/106/109, 2nd Floor is RJ-204/205/207.',
    },
    rooms: [
      { code: 'RJ-Basement', title: 'Electrical BEE Lab & Mentor Room', where: 'Dr. Prerana Mohapatra (PRM) BEE Lab & Wed Mentor-Mentee' },
      { code: 'RJ-101 / RJ-102', title: 'CSE-2 Main Lecture Halls', where: '1st Floor primary classrooms' },
      { code: 'RJ-106 & RJ-109', title: 'CSE-2 C++ Lab (SHV) & CAD Lab', where: '1st Floor labs' },
      { code: 'RJ-204 / 205 / 207', title: 'CSE-8 Lecture Classrooms', where: '2nd Floor classrooms' },
    ],
  },
];

export default function CabinNavigatorStudio({
  onAskAi,
  onActivity,
  attachmentsSlot,
}: {
  onAskAi?: (prompt: string) => void;
  onActivity?: (feature: string, what: string) => void;
  attachmentsSlot?: React.ReactNode;
}) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBlockId, setSelectedBlockId] = useState<CampusBlockId>('aryabhatta');
  const [originBlockId, setOriginBlockId] = useState<CampusBlockId | 'gate'>('gate');
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; caption: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string>('');

  const closeZoomPhoto = useCallback(() => {
    closeNavLayer('cabin:zoom-photo', () => setZoomPhoto(null));
  }, []);

  useNavBackLayer(Boolean(zoomPhoto), 'cabin:zoom-photo', () => setZoomPhoto(null), 'overlay');

  useEffect(() => {
    if (!zoomPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeZoomPhoto();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomPhoto, closeZoomPhoto]);

  const selectedBlock = useMemo(
    () => CAMPUS_BLOCKS.find((b) => b.id === selectedBlockId) || CAMPUS_BLOCKS[0],
    [selectedBlockId]
  );

  const visibleTeacherCabins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return VERIFIED_TEACHER_CABINS;
    return VERIFIED_TEACHER_CABINS.filter((card) =>
      `${card.teacherTitle} ${card.subjectRole} ${card.floorLabel} ${card.landmarkLine} ${card.plainDirections} ${card.sharedDoorNote || ''} ${card.keywords}`
        .toLowerCase()
        .includes(q)
    );
  }, [searchQuery]);

  const visibleOtherTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return OTHER_OUR_TEACHERS;
    return OTHER_OUR_TEACHERS.filter((t) =>
      `${t.name} ${t.shortCode} ${t.subject} ${t.knownRoomHint}`.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      onActivity?.('Copy Directions', text.slice(0, 72));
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
          onActivity?.('5-Block Map', `Selected ${blk.name} (${blk.shortCode})`);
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
    <div data-testid="cabin-navigator-studio" className="space-y-6 text-left">
      {/* 1. SIMPLE SEARCH BAR */}
      <div className="glossy-tile rounded-2xl border border-white/15 bg-black/60 backdrop-blur-md p-4 space-y-2.5">
        <div>
          <h2 className="text-base font-extrabold text-white">Our Teachers’ Cabins &amp; Real Photos</h2>
          <p className="text-xs text-slate-300">
            Find where your teachers sit, tap any photo to zoom, or check the 5-block campus layout right below.
          </p>
        </div>
        <div className="relative">
          <input
            type="text"
            data-testid="cabin-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search teacher or block (e.g. Prerna, Rahul, Shailja, Shreya, Aryabhatta, KC)..."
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
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {[
            { label: 'All (4)', q: '' },
            { label: 'Prerna Ma’am (AB 3F)', q: 'Prerna' },
            { label: 'Rahul Sir (AB 1F)', q: 'Rahul' },
            { label: 'Shailja Ma’am (KC 3F)', q: 'Shailja' },
            { label: 'Shreya Ma’am WebD (KC GF)', q: 'Shreya' },
          ].map((chip) => {
            const active = searchQuery.trim().toLowerCase() === chip.q.toLowerCase();
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => setSearchQuery(chip.q)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition ${
                  active
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : 'bg-white/[0.05] border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. ALL OUR TEACHERS' CABIN LOCATIONS & PHOTOS FIRST */}
      <div data-testid="our-teachers-cabins-section" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white">
            👩‍🏫 Verified Teacher Cabin Photos ({visibleTeacherCabins.length})
          </h3>
          <span className="text-[11px] text-emerald-300 font-medium">Tap any photo to open fullscreen</span>
        </div>

        {visibleTeacherCabins.length === 0 ? (
          <div className="glossy-tile rounded-2xl border border-white/10 p-4 text-center text-xs text-slate-300">
            No verified cabin photo matched &ldquo;{searchQuery}&rdquo;. Check remaining faculty or blocks below!
          </div>
        ) : (
          <div className="space-y-4">
            {visibleTeacherCabins.map((card) => (
              <div
                key={card.id}
                data-testid={`cabin-spot-${card.id}`}
                className="glossy-tile rounded-2xl border border-white/15 bg-black/65 backdrop-blur-md p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                      {card.floorLabel}
                    </span>
                    <h4 className="text-base font-extrabold text-white mt-1.5">{card.teacherTitle}</h4>
                    <p className="text-[11px] text-sky-200 font-medium">{card.subjectRole}</p>
                    <p className="text-xs font-semibold text-amber-200 mt-1">📍 {card.landmarkLine}</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => void copyText(card.id, card.copyText)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white cursor-pointer transition"
                    >
                      {copiedId === card.id ? '✓ Copied' : '📋 Copy'}
                    </button>
                    {onAskAi && (
                      <button
                        type="button"
                        onClick={() => {
                          onActivity?.('Ask AI Cabin', card.teacherTitle);
                          onAskAi(card.askPrompt);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 cursor-pointer transition"
                      >
                        Ask AI
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed bg-white/[0.04] border border-white/10 rounded-xl p-3">
                  {card.plainDirections}
                </p>

                {card.sharedDoorNote && (
                  <p className="text-[11px] text-slate-300 px-1">
                    ℹ️ {card.sharedDoorNote}
                  </p>
                )}

                <div className={`grid gap-3 ${card.photos.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-md'}`}>
                  {card.photos.map((ph) => (
                    <button
                      key={ph.src}
                      type="button"
                      onClick={() => {
                        setZoomPhoto(ph);
                        onActivity?.('Cabin Photo Zoom', `${card.teacherTitle}: ${ph.caption}`);
                      }}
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

        {/* Remaining Section Teachers (Photo adding soon) */}
        {visibleOtherTeachers.length > 0 && (
          <div className="glossy-tile rounded-2xl border border-white/12 bg-black/50 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-slate-200">
              📋 Other CSE-2 Faculty (Cabin Photos Adding Soon)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {visibleOtherTeachers.map((t) => (
                <div
                  key={t.shortCode}
                  className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{t.name}</div>
                    <div className="text-[10px] text-slate-300 truncate">{t.subject} • {t.knownRoomHint}</div>
                  </div>
                  {onAskAi && (
                    <button
                      type="button"
                      onClick={() => {
                        onActivity?.('Ask AI Teacher', t.name);
                        onAskAi(t.askPrompt);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-100 cursor-pointer flex-shrink-0"
                    >
                      Ask AI
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. UNDER THAT: REAL-LIFE 5-BLOCK LAYOUT (TAP ANY BLOCK) */}
      <div
        data-testid="real-life-5-block-layout"
        className="glossy-tile rounded-2xl border border-white/15 bg-black/60 backdrop-blur-md p-4 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-white">🗺️ Real-Life 5-Block Layout (Tap Any Block)</h3>
            <p className="text-[11px] text-slate-400">Exact campus block positions — tap any building to see inside &amp; directions</p>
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

        {/* Selected Block Rooms & Walking Directions */}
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

      {/* 4. EXTRA BOSS / UPLOADED CABIN PHOTOS */}
      {attachmentsSlot && (
        <div className="glossy-tile rounded-2xl border border-white/12 bg-black/55 backdrop-blur-md p-4 space-y-2">
          <div className="text-xs font-extrabold text-white">📁 Extra Uploaded Block Maps &amp; Cabin Photos</div>
          {attachmentsSlot}
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {zoomPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closeZoomPhoto}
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
                onClick={closeZoomPhoto}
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
