/**
 * Unified Live Academic Engine (IST-aware) for ikA's World.
 * Single source of truth for:
 * 1. Real-time semester phase, next exam/practical countdowns, and active holidays
 * 2. Cross-checked CSE-2 & CSE-8 period-by-period weekly timetables (single subject per period)
 * 3. Live current/next lecture radar & rotating Academic Help + Uploads roller slides
 */

export interface AcademicHolidayEntry {
  name: string;
  month: number; // 0-indexed (0 = Jan, 10 = Nov, 11 = Dec)
  startDay: number;
  endDay: number;
  year: number;
}

export const OFFICIAL_ACADEMIC_HOLIDAYS: AcademicHolidayEntry[] = [
  { name: 'Shravan Shivratri 🔱', month: 7, startDay: 11, endDay: 11, year: 2026 },
  { name: 'Independence Day 🇮🇳', month: 7, startDay: 15, endDay: 15, year: 2026 },
  { name: 'Eid-e-Milad 🌙', month: 7, startDay: 26, endDay: 26, year: 2026 },
  { name: 'Raksha Bandhan 🧵', month: 7, startDay: 28, endDay: 28, year: 2026 },
  { name: 'Janmashtami 🪈', month: 8, startDay: 4, endDay: 4, year: 2026 },
  { name: 'Gandhi Jayanti 🇮🇳', month: 9, startDay: 2, endDay: 2, year: 2026 },
  { name: 'Maha Navmi 🪔', month: 9, startDay: 19, endDay: 19, year: 2026 },
  { name: 'Dussehra 🏹', month: 9, startDay: 20, endDay: 20, year: 2026 },
  { name: 'Diwali Holidays 🪔', month: 10, startDay: 6, endDay: 13, year: 2026 },
  { name: 'Guru Nanak Jayanti 🙏', month: 10, startDay: 24, endDay: 24, year: 2026 },
  { name: 'Christmas Day 🎄', month: 11, startDay: 25, endDay: 25, year: 2026 },
  { name: 'New Year Day 🎉', month: 0, startDay: 1, endDay: 1, year: 2027 },
  { name: 'Republic Day 🇮🇳', month: 0, startDay: 26, endDay: 26, year: 2027 },
];

export interface TimetableSlot {
  subject: string;
  shortLabel: string;
  faculty: string;
  room: string;
  isLab?: boolean;
  colSpan?: number;
  toneClass: string;
}

export interface DayScheduleRow {
  dayIndex: number; // 1 = Mon .. 5 = Fri
  dayName: string;
  dayShort: string;
  defaultRoom: string;
  slots: TimetableSlot[];
}

export interface PeriodTiming {
  id: string;
  label: string;
  startMin: number;
  endMin: number;
  timeText: string;
  isLunch?: boolean;
}

export const CSE2_PERIOD_TIMINGS: PeriodTiming[] = [
  { id: 'P1', label: 'I', startMin: 8 * 60 + 50, endMin: 9 * 60 + 40, timeText: '08:50-09:40' },
  { id: 'P2', label: 'II', startMin: 9 * 60 + 40, endMin: 10 * 60 + 30, timeText: '09:40-10:30' },
  { id: 'P3', label: 'III', startMin: 10 * 60 + 40, endMin: 11 * 60 + 30, timeText: '10:40-11:30' },
  { id: 'P4', label: 'IV', startMin: 11 * 60 + 30, endMin: 12 * 60 + 20, timeText: '11:30-12:20' },
  { id: 'LUNCH', label: 'Lunch', startMin: 12 * 60 + 20, endMin: 13 * 60 + 10, timeText: '12:20-01:10', isLunch: true },
  { id: 'P6', label: 'VI', startMin: 13 * 60 + 10, endMin: 14 * 60 + 0, timeText: '01:10-02:00' },
  { id: 'P7', label: 'VII', startMin: 14 * 60 + 0, endMin: 14 * 60 + 50, timeText: '02:00-02:50' },
  { id: 'P8', label: 'VIII', startMin: 14 * 60 + 50, endMin: 15 * 60 + 40, timeText: '02:50-03:40' },
  { id: 'P9', label: 'IX', startMin: 15 * 60 + 40, endMin: 16 * 60 + 30, timeText: '03:40-04:30' },
];

export const CSE8_PERIOD_TIMINGS: PeriodTiming[] = [
  { id: 'P1', label: 'I', startMin: 8 * 60 + 50, endMin: 9 * 60 + 40, timeText: '08:50-09:40' },
  { id: 'P2', label: 'II', startMin: 9 * 60 + 40, endMin: 10 * 60 + 30, timeText: '09:40-10:30' },
  { id: 'P3', label: 'III', startMin: 10 * 60 + 40, endMin: 11 * 60 + 30, timeText: '10:40-11:30' },
  { id: 'P4', label: 'IV', startMin: 11 * 60 + 30, endMin: 12 * 60 + 20, timeText: '11:30-12:20' },
  { id: 'P5', label: 'V', startMin: 12 * 60 + 20, endMin: 13 * 60 + 10, timeText: '12:20-01:10' },
  { id: 'LUNCH', label: 'Lunch', startMin: 13 * 60 + 10, endMin: 14 * 60 + 0, timeText: '01:10-02:00', isLunch: true },
  { id: 'P7', label: 'VII', startMin: 14 * 60 + 0, endMin: 14 * 60 + 50, timeText: '02:00-02:50' },
  { id: 'P8', label: 'VIII', startMin: 14 * 60 + 50, endMin: 15 * 60 + 40, timeText: '02:50-03:40' },
  { id: 'P9', label: 'IX', startMin: 15 * 60 + 40, endMin: 16 * 60 + 30, timeText: '03:40-04:30' },
];

/**
 * Cross-checked Section CSE-2 Weekly Time Table (TM-07 • w.e.f. 08.12.2026 • ODD Sem 2026-27).
 * Each lecture occupies its own single period; EVS [25AS103] always stands alone cleanly.
 */
export const CSE2_WEEKLY_SCHEDULE: DayScheduleRow[] = [
  {
    dayIndex: 1,
    dayName: 'Monday',
    dayShort: 'Mon',
    defaultRoom: 'RJ-102',
    slots: [
      { subject: 'Essentials of AI [25AI101]', shortLabel: 'Ess. of AI', faculty: 'Mr. Rahul Singh (RS)', room: 'RJ-102', toneClass: 'text-cyan-300' },
      { subject: 'Applied Physics [25AS101]', shortLabel: 'Physics', faculty: 'Dr. Kartika M. (KM)', room: 'RJ-102', toneClass: 'text-emerald-300' },
      { subject: 'Maths / FLAS [25AS102]', shortLabel: 'Maths FLAS', faculty: 'Dr. Vimal S. (VSV)', room: 'RJ-102', toneClass: 'text-blue-300' },
      { subject: 'Basics of Electrical [25EL101]', shortLabel: 'Electrical BEE', faculty: 'Dr. Prerana M. (PRM)', room: 'RJ-102', toneClass: 'text-amber-300' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'Maths / FLAS [25AS102]', shortLabel: 'Maths FLAS', faculty: 'VSV, APG', room: 'RJ-101', toneClass: 'text-blue-200' },
      { subject: 'Programming in C++ [25CS101]', shortLabel: 'Prog in C++', faculty: 'Ms. Shailja V. (SHV)', room: 'RJ-101', toneClass: 'text-purple-300' },
      { subject: 'Physics Lab [25AS151]', shortLabel: 'Physics Lab', faculty: 'KM, SK', room: 'KC-310', isLab: true, colSpan: 2, toneClass: 'text-emerald-300 bg-emerald-950/20 text-center border-x border-emerald-500/20' },
    ],
  },
  {
    dayIndex: 2,
    dayName: 'Tuesday',
    dayShort: 'Tue',
    defaultRoom: 'RJ-102',
    slots: [
      { subject: 'Maths / FLAS [25AS102]', shortLabel: 'Maths FLAS', faculty: 'Dr. Vimal S. (VSV)', room: 'RJ-102', toneClass: 'text-blue-300' },
      { subject: 'Web Designing Workshop I [25VA101]', shortLabel: 'Web Design', faculty: 'Mr. Shivam M. (SHM)', room: 'RJ-102', toneClass: 'text-orange-300' },
      { subject: 'Environment & Sustainability [25AS103]', shortLabel: 'EVS', faculty: 'Dr. Divyanshi S. (DSH)', room: 'RJ-102', toneClass: 'text-teal-300 font-semibold' },
      { subject: 'Essentials of AI [25AI101]', shortLabel: 'Ess. of AI', faculty: 'Mr. Rahul Singh (RS)', room: 'RJ-102', toneClass: 'text-cyan-300' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'Programming in C++ Lab [25CS151]', shortLabel: 'C++ Lab', faculty: 'Ms. Shailja V. (SHV)', room: 'RJ-106', isLab: true, colSpan: 2, toneClass: 'text-purple-300 bg-purple-950/20 text-center border-x border-purple-500/20' },
      { subject: 'Basics of Electrical [25EL101]', shortLabel: 'Electrical BEE', faculty: 'Dr. Prerana M. (PRM)', room: 'RJ-101', toneClass: 'text-amber-300' },
      { subject: 'Applied Physics [25AS101]', shortLabel: 'Physics', faculty: 'Dr. Kartika M. (KM)', room: 'RJ-101', toneClass: 'text-emerald-300' },
    ],
  },
  {
    dayIndex: 3,
    dayName: 'Wednesday',
    dayShort: 'Wed',
    defaultRoom: 'RJ-102',
    slots: [
      { subject: 'Programming in C++ [25CS101]', shortLabel: 'Prog in C++', faculty: 'Ms. Shailja V. (SHV)', room: 'RJ-102', toneClass: 'text-purple-300' },
      { subject: 'Basics of Electrical [25EL101]', shortLabel: 'Electrical BEE', faculty: 'Dr. Prerana M. (PRM)', room: 'RJ-102', toneClass: 'text-amber-300' },
      { subject: 'Maths / FLAS [25AS102]', shortLabel: 'Maths FLAS', faculty: 'Dr. Vimal S. (VSV)', room: 'RJ-102', toneClass: 'text-blue-300' },
      { subject: 'Applied Physics [25AS101]', shortLabel: 'Physics', faculty: 'Dr. Kartika M. (KM)', room: 'RJ-102', toneClass: 'text-emerald-300' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'Basic Electrical Engg. Lab [25EL151]', shortLabel: 'BEE Lab', faculty: 'PRM, DPK', room: 'RJ-Basement', isLab: true, colSpan: 2, toneClass: 'text-yellow-300 bg-yellow-950/20 text-center border-x border-yellow-500/20' },
      { subject: 'Mentor-Mentee Counseling', shortLabel: 'Mentor-Mentee', faculty: 'PRM, DSH, RS', room: 'RJ-Basement', colSpan: 2, toneClass: 'text-pink-300 bg-pink-950/20 text-center border-x border-pink-500/20' },
    ],
  },
  {
    dayIndex: 4,
    dayName: 'Thursday',
    dayShort: 'Thu',
    defaultRoom: 'RJ-102',
    slots: [
      { subject: 'Basics of Electrical [25EL101]', shortLabel: 'Electrical BEE', faculty: 'Dr. Prerana M. (PRM)', room: 'RJ-102', toneClass: 'text-amber-300' },
      { subject: 'Maths / FLAS [25AS102]', shortLabel: 'Maths FLAS', faculty: 'Dr. Vimal S. (VSV)', room: 'RJ-102', toneClass: 'text-blue-300' },
      { subject: 'CAD Lab [25ME152]', shortLabel: 'CAD Lab', faculty: 'DTS, ASX', room: 'RJ-109', isLab: true, colSpan: 2, toneClass: 'text-rose-300 bg-rose-950/20 text-center border-x border-rose-500/20' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'Environment & Sustainability [25AS103]', shortLabel: 'EVS', faculty: 'Dr. Divyanshi S. (DSH)', room: 'RJ-102', toneClass: 'text-teal-300 font-semibold' },
      { subject: 'Applied Physics [25AS101]', shortLabel: 'Physics', faculty: 'Dr. Kartika M. (KM)', room: 'RJ-102', toneClass: 'text-emerald-300' },
      { subject: 'Maths / FLAS [25AS102]', shortLabel: 'Maths FLAS', faculty: 'Dr. Vimal S. (VSV)', room: 'RJ-102', toneClass: 'text-blue-300' },
      { subject: 'Programming in C++ [25CS102]', shortLabel: 'Prog in C++ (25CS102)', faculty: 'Ms. Shailja V. (SHV)', room: 'RJ-102', toneClass: 'text-purple-300' },
    ],
  },
  {
    dayIndex: 5,
    dayName: 'Friday',
    dayShort: 'Fri',
    defaultRoom: 'RJ-102',
    slots: [
      { subject: 'Applied Physics [25AS101]', shortLabel: 'Physics', faculty: 'Dr. Kartika M. (KM)', room: 'RJ-102', toneClass: 'text-emerald-300' },
      { subject: 'Programming in C++ [25CS101]', shortLabel: 'Prog in C++', faculty: 'Ms. Shailja V. (SHV)', room: 'RJ-102', toneClass: 'text-purple-300' },
      { subject: 'Web Designing Workshop I [25VA151]', shortLabel: 'Web Design Lab', faculty: 'G1: SHM • G2: SYS', room: 'KCLG-03 / KCLG-04', isLab: true, colSpan: 2, toneClass: 'text-orange-300 bg-orange-950/20 text-center border-x border-orange-500/20' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'Maths / FLAS [25AS102]', shortLabel: 'Maths FLAS', faculty: 'Dr. Vimal S. (VSV)', room: 'RJ-102', toneClass: 'text-blue-300' },
      { subject: 'Environment & Sustainability [25AS103]', shortLabel: 'EVS', faculty: 'Dr. Divyanshi S. (DSH)', room: 'RJ-102', toneClass: 'text-teal-300 font-semibold' },
      { subject: 'Essentials of AI [25AI101]', shortLabel: 'Ess. of AI', faculty: 'Mr. Rahul Singh (RS)', room: 'RJ-102', toneClass: 'text-cyan-300' },
      { subject: 'Basics of Electrical [25EL101]', shortLabel: 'Electrical BEE', faculty: 'Dr. Prerana M. (PRM)', room: 'RJ-102', toneClass: 'text-amber-300' },
    ],
  },
];

export const CSE8_WEEKLY_SCHEDULE: DayScheduleRow[] = [
  {
    dayIndex: 1,
    dayName: 'Monday',
    dayShort: 'Mon',
    defaultRoom: 'RJ-204',
    slots: [
      { subject: 'ME-BMEA [25ME101]', shortLabel: 'ME-BMEA', faculty: 'MYK', room: 'RJ-204', toneClass: 'text-amber-400' },
      { subject: 'ME-BMEA [25ME101]', shortLabel: 'ME-BMEA', faculty: 'MYK', room: 'RJ-204', toneClass: 'text-amber-400' },
      { subject: 'AS-FLAS [25AS102]', shortLabel: 'AS-FLAS', faculty: 'BP', room: 'RJ-204', toneClass: 'text-blue-400' },
      { subject: 'CS-PC++ [25CS101]', shortLabel: 'CS-PC++', faculty: 'SA', room: 'RJ-204', toneClass: 'text-emerald-400' },
      { subject: 'CS-PC++ [25CS101]', shortLabel: 'CS-PC++', faculty: 'SA', room: 'RJ-204', toneClass: 'text-emerald-400' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'CS-PC++ Lab [25CS151]', shortLabel: 'CS-PC++ Lab (25CS151)', faculty: 'G1: SA (KCLG-05) • G2: MML (KCLG-06)', room: 'KC Ground', isLab: true, colSpan: 2, toneClass: 'text-cyan-300 bg-cyan-950/20 text-center border-x border-cyan-500/20' },
      { subject: 'HU-SS [25HU101]', shortLabel: 'HU-SS', faculty: 'AV (RJ-204)', room: 'RJ-204', toneClass: 'text-purple-300' },
    ],
  },
  {
    dayIndex: 2,
    dayName: 'Tuesday',
    dayShort: 'Tue',
    defaultRoom: 'RJ-205',
    slots: [
      { subject: 'ME-BMEA [25ME101]', shortLabel: 'ME-BMEA', faculty: 'MYK', room: 'RJ-205', toneClass: 'text-amber-400' },
      { subject: 'AS-FLAS [25AS102]', shortLabel: 'AS-FLAS', faculty: 'BP', room: 'RJ-205', toneClass: 'text-blue-400' },
      { subject: 'HU-SS [25HU101]', shortLabel: 'HU-SS', faculty: 'AV', room: 'RJ-205', toneClass: 'text-purple-300' },
      { subject: 'CS-PC++ [25CS101]', shortLabel: 'CS-PC++', faculty: 'SA', room: 'RJ-205', toneClass: 'text-emerald-400' },
      { subject: 'AS-FLAS-T [25AS102]', shortLabel: 'AS-FLAS-T', faculty: 'BP', room: 'RJ-205', toneClass: 'text-blue-300' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'G1: ME-DM Lab / G2: HU-PC Lab', shortLabel: 'G1: ME-DM Lab (MYK, VB) • G2: HU-PC Lab (SS, KC-510)', faculty: 'MYK / SS', room: 'VB / KC-510', isLab: true, colSpan: 2, toneClass: 'text-amber-300 bg-amber-950/20 text-center border-x border-amber-500/20' },
      { subject: 'Mentor-Mentee', shortLabel: 'Mentor-Mentee', faculty: 'MYK / BP (RJ-205)', room: 'RJ-205', toneClass: 'text-pink-300' },
    ],
  },
  {
    dayIndex: 3,
    dayName: 'Wednesday',
    dayShort: 'Wed',
    defaultRoom: 'RJ-207',
    slots: [
      { subject: 'AS-FLAS [25AS102]', shortLabel: 'AS-FLAS', faculty: 'BP', room: 'RJ-207', toneClass: 'text-blue-400' },
      { subject: 'CS-PC++ [25CS101]', shortLabel: 'CS-PC++', faculty: 'SA', room: 'RJ-207', toneClass: 'text-emerald-400' },
      { subject: 'ME-BMEA [25ME101]', shortLabel: 'ME-BMEA', faculty: 'MYK', room: 'RJ-207', toneClass: 'text-amber-400' },
      { subject: 'HU-DT [25HU102]', shortLabel: 'HU-DT', faculty: 'SSH', room: 'RJ-207', toneClass: 'text-rose-400' },
      { subject: 'HU-DT [25HU102]', shortLabel: 'HU-DT', faculty: 'SSH', room: 'RJ-207', toneClass: 'text-rose-400' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'VA-WDW-I [25VA151]', shortLabel: 'VA-WDW-I (25VA151)', faculty: 'RPS (KC-509 Computer Lab)', room: 'KC-509', isLab: true, colSpan: 2, toneClass: 'text-indigo-300 bg-indigo-950/20 text-center border-x border-indigo-500/20' },
      { subject: 'Library / Sports', shortLabel: 'Lib / Sports', faculty: 'Campus', room: 'Campus', toneClass: 'text-gray-400' },
    ],
  },
  {
    dayIndex: 4,
    dayName: 'Thursday',
    dayShort: 'Thu',
    defaultRoom: 'RJ-207',
    slots: [
      { subject: 'HU-SS [25HU101]', shortLabel: 'HU-SS', faculty: 'AV', room: 'RJ-207', toneClass: 'text-purple-300' },
      { subject: 'AS-FLAS [25AS102]', shortLabel: 'AS-FLAS', faculty: 'BP', room: 'RJ-207', toneClass: 'text-blue-400' },
      { subject: 'CS-PC++ [25CS101]', shortLabel: 'CS-PC++', faculty: 'SA', room: 'RJ-207', toneClass: 'text-emerald-400' },
      { subject: 'ME-BMEA [25ME101]', shortLabel: 'ME-BMEA', faculty: 'MYK', room: 'RJ-207', toneClass: 'text-amber-400' },
      { subject: 'ME-BMEA-T [25ME101]', shortLabel: 'ME-BMEA-T', faculty: 'MYK', room: 'RJ-207', toneClass: 'text-amber-300' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'G1: HU-PC Lab / G2: ME-DM Lab', shortLabel: 'G1: HU-PC Lab (SS, KC-510) • G2: ME-DM Lab (MYK, VB)', faculty: 'SS / MYK', room: 'KC-510 / VB', isLab: true, colSpan: 2, toneClass: 'text-teal-300 bg-teal-950/20 text-center border-x border-teal-500/20' },
      { subject: 'VA-FSA', shortLabel: 'VA-FSA', faculty: 'BH-115/216', room: 'BH-115/216', toneClass: 'text-yellow-300' },
    ],
  },
  {
    dayIndex: 5,
    dayName: 'Friday',
    dayShort: 'Fri',
    defaultRoom: 'RJ-207',
    slots: [
      { subject: 'CS-PC++ [25CS101]', shortLabel: 'CS-PC++', faculty: 'SA', room: 'RJ-207', toneClass: 'text-emerald-400' },
      { subject: 'AS-FLAS [25AS102]', shortLabel: 'AS-FLAS', faculty: 'BP', room: 'RJ-207', toneClass: 'text-blue-400' },
      { subject: 'HU-DT [25HU102]', shortLabel: 'HU-DT', faculty: 'SSH', room: 'RJ-207', toneClass: 'text-rose-400' },
      { subject: 'ME-BMEA [25ME101]', shortLabel: 'ME-BMEA', faculty: 'MYK', room: 'RJ-207', toneClass: 'text-amber-400' },
      { subject: 'HU-SS [25HU101]', shortLabel: 'HU-SS', faculty: 'AV', room: 'RJ-207', toneClass: 'text-purple-300' },
      { subject: 'Lunch Break', shortLabel: 'Lunch', faculty: '', room: 'Cafeteria', toneClass: 'text-gray-500 italic bg-white/[0.02]' },
      { subject: 'VA-WDW-I [25VA151]', shortLabel: 'VA-WDW-I (25VA151)', faculty: 'RPS (KC-509 Computer Lab)', room: 'KC-509', isLab: true, colSpan: 2, toneClass: 'text-indigo-300 bg-indigo-950/20 text-center border-x border-indigo-500/20' },
      { subject: 'Club Activity', shortLabel: 'Club Activity', faculty: 'RJ-207', room: 'RJ-207', toneClass: 'text-gray-400' },
    ],
  },
];

function expandSlotsToPeriodMap(
  slots: TimetableSlot[],
  timings: PeriodTiming[]
): Array<{ timing: PeriodTiming; slot: TimetableSlot }> {
  const out: Array<{ timing: PeriodTiming; slot: TimetableSlot }> = [];
  let pIdx = 0;
  for (const slot of slots) {
    const span = slot.colSpan || 1;
    for (let s = 0; s < span; s++) {
      if (timings[pIdx]) {
        out.push({ timing: timings[pIdx], slot });
      }
      pIdx++;
    }
  }
  return out;
}

export interface LiveClassStatus {
  status: string;
  text: string;
  room: string;
}

export function getLiveClassStatus(sectionOrIsCse8: boolean | string, now = new Date()): LiveClassStatus {
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const year = ist.getFullYear();
  const month = ist.getMonth();
  const date = ist.getDate();
  const day = ist.getDay();
  const currentMins = ist.getHours() * 60 + ist.getMinutes();

  const currentHoliday = OFFICIAL_ACADEMIC_HOLIDAYS.find(
    (h) => h.year === year && h.month === month && date >= h.startDay && date <= h.endDay
  );

  const normalizedSec =
    typeof sectionOrIsCse8 === 'boolean'
      ? sectionOrIsCse8
        ? 'CSE-8'
        : 'CSE-2'
      : String(sectionOrIsCse8 || 'CSE-2').toUpperCase().trim();
  const isOtherCommonCse = normalizedSec !== 'CSE-2' && normalizedSec !== 'CSE-8';
  const isCSE8 = normalizedSec === 'CSE-8';

  if (currentHoliday) {
    return { status: 'Holiday', text: `Holiday: ${currentHoliday.name}`, room: 'Campus Closed' };
  }
  if (day === 0 || day === 6) {
    return { status: 'Weekend', text: 'No lectures scheduled today 🎉', room: 'Next: Mon 08:50 AM' };
  }
  if (isOtherCommonCse) {
    if (currentMins >= 16 * 60 + 30) {
      return { status: 'Over', text: 'Academic hours concluded for today 📚', room: 'ABES Campus' };
    }
    if (currentMins >= 10 * 60 + 30 && currentMins < 10 * 60 + 40) {
      return { status: 'Break', text: 'Short Break (10:30 – 10:40 AM)', room: 'ABES Campus' };
    }
    if (currentMins >= 12 * 60 + 20 && currentMins < 14 * 60) {
      return { status: 'Campus', text: 'Mid-Day / Lunch Hours Active (Common CSE)', room: 'ABES Campus' };
    }
    return { status: 'All-CSE', text: 'B.Tech 1st Year Common CSE Hub Active', room: '08:50 AM – 04:30 PM' };
  }

  const schedule = isCSE8 ? CSE8_WEEKLY_SCHEDULE : CSE2_WEEKLY_SCHEDULE;
  const timings = isCSE8 ? CSE8_PERIOD_TIMINGS : CSE2_PERIOD_TIMINGS;
  const dayRow = schedule.find((r) => r.dayIndex === day);

  if (!dayRow) {
    return { status: 'Weekend', text: 'No lectures scheduled today 🎉', room: 'Next: Mon 08:50 AM' };
  }
  if (currentMins < 8 * 60 + 50) {
    const firstSlot = dayRow.slots[0];
    return {
      status: 'Upcoming',
      text: `First Class (08:50): ${firstSlot?.shortLabel || 'Lecture'}${firstSlot?.faculty ? ` (${firstSlot.faculty})` : ''}`,
      room: firstSlot?.room || dayRow.defaultRoom,
    };
  }
  if (currentMins >= 16 * 60 + 30) {
    return { status: 'Over', text: 'All lectures concluded for today 📚', room: dayRow.defaultRoom };
  }
  if (currentMins >= 10 * 60 + 30 && currentMins < 10 * 60 + 40) {
    return { status: 'Break', text: 'Short Break (10:30 – 10:40 AM)', room: dayRow.defaultRoom };
  }

  const expanded = expandSlotsToPeriodMap(dayRow.slots, timings);
  const current = expanded.find((p) => currentMins >= p.timing.startMin && currentMins < p.timing.endMin);
  if (current) {
    if (current.timing.isLunch) {
      return {
        status: 'Break',
        text: `Lunch Break (${current.timing.timeText})`,
        room: 'Cafeteria / Ground',
      };
    }
    const facultyLabel = current.slot.faculty ? ` (${current.slot.faculty})` : '';
    return {
      status: 'Live',
      text: `${current.slot.shortLabel}${facultyLabel}`,
      room: current.slot.room || dayRow.defaultRoom,
    };
  }

  return { status: 'Live', text: 'Academic Hours Active', room: dayRow.defaultRoom };
}

export interface AcademicMilestoneStatus {
  id: string;
  label: string;
  dateLabel: string;
  state: 'completed' | 'active' | 'upcoming';
  daysLeft: number;
}

export interface LiveAcademicPulse {
  istYmd: string;
  istDateStr: string;
  dayName: string;
  headline: string;
  subline: string;
  milestones: AcademicMilestoneStatus[];
  countdowns: {
    pa2: number;
    pue: number;
    examForm: number;
    endPractical: number;
    endTheory: number;
    endSem: number;
  };
  nextExamLabel: string;
  nextExamDays: number;
  upcomingHoliday: string | null;
}

export const INITIAL_ACADEMIC_PULSE: LiveAcademicPulse = {
  istYmd: '',
  istDateStr: 'Live',
  dayName: 'Academic Hub',
  headline: 'Exam Form Dec 26–31 • Make-Up Jan 4–11 • End-Term Jan 16–29',
  subline: 'COE Ref 051/052: Make-Up (Jan 4–11, 3:00–4:15 PM) • End-Term (Jan 16–29, 2:30–4:30 PM)',
  milestones: [
    { id: 'start', label: 'Sem Classes Started', dateLabel: 'Sep 10', state: 'completed', daysLeft: 0 },
    { id: 'mt1', label: 'MT-1 Exams', dateLabel: 'Oct 12–16', state: 'completed', daysLeft: 0 },
    { id: 'mt2', label: 'MT-2 Exams', dateLabel: 'Nov 30–Dec 7', state: 'completed', daysLeft: 0 },
    { id: 'pa2', label: 'Practical Assessment-II', dateLabel: 'Dec 14–18', state: 'completed', daysLeft: 0 },
    { id: 'examform', label: 'Exam Form', dateLabel: 'Dec 26–31', state: 'active', daysLeft: 0 },
    { id: 'pue', label: 'Make-Up Test (Ref 051)', dateLabel: 'Jan 4–11', state: 'upcoming', daysLeft: 6 },
    { id: 'endprac', label: 'End Practicals & ERP', dateLabel: 'Jan 7–13', state: 'upcoming', daysLeft: 9 },
    { id: 'endsem', label: 'End-Term Exams (Ref 052)', dateLabel: 'Jan 16–29', state: 'upcoming', daysLeft: 18 },
  ],
  countdowns: { pa2: 0, pue: 6, examForm: 0, endPractical: 9, endTheory: 18, endSem: 18 },
  nextExamLabel: 'Make-Up Jan 4–11 • End-Term Jan 16–29',
  nextExamDays: 6,
  upcomingHoliday: 'New Year Day 🎉 (01/01)',
};

/**
 * Computes real-time academic calendar state relative to today's IST date
 * so UI banners, countdowns, and Gemini chat stay accurate every day.
 */
export function getLiveAcademicPulse(now = new Date()): LiveAcademicPulse {
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const y = ist.getFullYear();
  const m = String(ist.getMonth() + 1).padStart(2, '0');
  const d = String(ist.getDate()).padStart(2, '0');
  const ymd = `${y}-${m}-${d}`;
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = dayNames[ist.getDay()];

  const midnightIst = new Date(`${ymd}T00:00:00+05:30`).getTime();
  const daysUntil = (isoDate: string) =>
    Math.max(0, Math.ceil((new Date(`${isoDate}T00:00:00+05:30`).getTime() - midnightIst) / (1000 * 60 * 60 * 24)));

  const rawMilestones: Array<{ id: string; label: string; dateLabel: string; start: string; end: string }> = [
    { id: 'start', label: 'Sem Classes Started', dateLabel: 'Sep 10', start: '2026-09-10', end: '2026-09-10' },
    { id: 'mt1', label: 'MT-1 Exams', dateLabel: 'Oct 12–16', start: '2026-10-12', end: '2026-10-16' },
    { id: 'mt2', label: 'MT-2 Exams', dateLabel: 'Nov 30–Dec 7', start: '2026-11-30', end: '2026-12-07' },
    { id: 'pa2', label: 'Practical Assessment-II', dateLabel: 'Dec 14–18', start: '2026-12-14', end: '2026-12-18' },
    { id: 'examform', label: 'Exam Form', dateLabel: 'Dec 26–31', start: '2026-12-26', end: '2026-12-31' },
    { id: 'pue', label: 'Make-Up Test (Ref 051)', dateLabel: 'Jan 4–11', start: '2027-01-04', end: '2027-01-11' },
    { id: 'endprac', label: 'End Practicals & ERP', dateLabel: 'Jan 7–13', start: '2027-01-07', end: '2027-01-13' },
    { id: 'endsem', label: 'End-Term Exams (Ref 052)', dateLabel: 'Jan 16–29', start: '2027-01-16', end: '2027-01-29' },
  ];

  const milestones: AcademicMilestoneStatus[] = rawMilestones.map((item) => {
    const state: 'completed' | 'active' | 'upcoming' =
      ymd > item.end ? 'completed' : ymd >= item.start ? 'active' : 'upcoming';
    return {
      id: item.id,
      label: item.label,
      dateLabel: item.dateLabel,
      state,
      daysLeft: daysUntil(item.start),
    };
  });

  const pa2Days = daysUntil('2026-12-14');
  const pueDays = daysUntil('2027-01-04');
  const examFormDays = daysUntil('2026-12-26');
  const endPracticalDays = daysUntil('2027-01-07');
  const endTheoryDays = daysUntil('2027-01-16');
  const endSemDays = endTheoryDays;

  const activeAll = milestones.filter((ms) => ms.state === 'active');
  const activeNow = activeAll[0];
  const nextUp = milestones.find((ms) => ms.state === 'upcoming');

  let headline = 'Regular Classes & End-Term Prep Active';
  let subline = `Make-Up in ${pueDays}d (Jan 4–11, 3:00–4:15 PM) • End-Term Theory in ${endTheoryDays}d (Jan 16–29, 2:30–4:30 PM)`;

  if (activeAll.length > 0) {
    headline =
      activeAll.length > 1
        ? `🔴 LIVE NOW: ${activeAll.map((a) => `${a.label} (${a.dateLabel})`).join(' + ')}`
        : `🔴 LIVE NOW: ${activeNow.label} (${activeNow.dateLabel})`;
    subline = nextUp
      ? `Next: ${nextUp.label} in ${nextUp.daysLeft}d (${nextUp.dateLabel}) • End-Term Theory Jan 16–29 (2:30–4:30 PM)`
      : 'End-Term Evaluation Window Active (Jan 16–29)';
  } else if (nextUp) {
    headline =
      nextUp.id === 'pa2'
        ? `🔬 Next Up: Practical Assessment-II in ${nextUp.daysLeft}d (${nextUp.dateLabel})`
        : nextUp.id === 'pue'
        ? `📝 Next Up: Make-Up Test (3:00–4:15 PM) in ${nextUp.daysLeft}d (${nextUp.dateLabel})`
        : nextUp.id === 'examform'
        ? `🧾 Next Up: Exam Form Filing (COE) in ${nextUp.daysLeft}d (${nextUp.dateLabel})`
        : nextUp.id === 'endprac'
        ? `🔬 Next Up: End-Term Practicals & ERP Marks in ${nextUp.daysLeft}d (${nextUp.dateLabel})`
        : `🏁 Next Up: ${nextUp.label} in ${nextUp.daysLeft}d (${nextUp.dateLabel})`;
  }

  // Next holiday within 30 days
  let upcomingHoliday: string | null = null;
  for (const h of OFFICIAL_ACADEMIC_HOLIDAYS) {
    const hMonth = String(h.month + 1).padStart(2, '0');
    const hDay = String(h.startDay).padStart(2, '0');
    const hIso = `${h.year}-${hMonth}-${hDay}`;
    if (hIso >= ymd) {
      const diff = daysUntil(hIso);
      if (diff <= 30) {
        upcomingHoliday = `${h.name} (${hDay}/${hMonth} • ${diff === 0 ? 'Today!' : `in ${diff}d`})`;
      }
      break;
    }
  }

  const nextExamLabel = activeNow
    ? activeNow.label
    : nextUp
    ? nextUp.label
    : 'End-Term Prep';
  const nextExamDays = activeNow ? 0 : nextUp ? nextUp.daysLeft : 0;

  return {
    istYmd: ymd,
    istDateStr: ist.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    dayName,
    headline,
    subline,
    milestones,
    countdowns: {
      pa2: pa2Days,
      pue: pueDays,
      examForm: examFormDays,
      endPractical: endPracticalDays,
      endTheory: endTheoryDays,
      endSem: endSemDays,
    },
    nextExamLabel,
    nextExamDays,
    upcomingHoliday,
  };
}

export type ClassBellKind = 'first_class' | 'after_lunch' | 'day_over';

export interface ClassBellEvent {
  kind: ClassBellKind;
  ymd: string;
  section: 'CSE-2' | 'CSE-8';
  dayName: string;
  title: string;
  body: string;
  timeLabel: string;
  subject: string;
  room: string;
  faculty: string;
  vibratePattern: number[];
  soundKind: 'upcoming' | 'over';
  triggerKey: string;
  expiresAtMin: number;
}

export interface ClassAlertWindowInfo {
  firstBellTime: string;
  firstStartTime: string;
  firstSubject: string;
  afterLunchBellTime: string;
  afterLunchStartTime: string;
  afterLunchSubject: string;
  overTime: string;
  dayName: string;
  isOverNow: boolean;
}

function formatIst12Hour(totalMin: number): string {
  const h24 = Math.floor(totalMin / 60) % 24;
  const m = totalMin % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

function getBellPartsForDay(dayRow: DayScheduleRow, timings: PeriodTiming[]) {
  const expanded = expandSlotsToPeriodMap(dayRow.slots, timings);
  const firstPeriod = expanded.find((p) => !p.timing.isLunch);
  const lunchIdx = expanded.findIndex((p) => p.timing.isLunch);
  const afterLunchPeriod =
    lunchIdx >= 0 ? expanded.slice(lunchIdx + 1).find((p) => !p.timing.isLunch) : undefined;
  const lastPeriod = [...expanded].reverse().find((p) => !p.timing.isLunch);
  return { firstPeriod, afterLunchPeriod, lastPeriod };
}

export function getClassAlertWindows(isCSE8: boolean, now = new Date()): ClassAlertWindowInfo {
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const day = ist.getDay();
  const currentMins = ist.getHours() * 60 + ist.getMinutes();
  const schedule = isCSE8 ? CSE8_WEEKLY_SCHEDULE : CSE2_WEEKLY_SCHEDULE;
  const timings = isCSE8 ? CSE8_PERIOD_TIMINGS : CSE2_PERIOD_TIMINGS;
  const dayRow = schedule.find((r) => r.dayIndex === day) || schedule[0];
  const { firstPeriod, afterLunchPeriod, lastPeriod } = getBellPartsForDay(dayRow, timings);

  const firstStart = firstPeriod?.timing.startMin ?? 8 * 60 + 50;
  const afterLunchStart = afterLunchPeriod?.timing.startMin ?? (isCSE8 ? 14 * 60 : 13 * 60 + 10);
  const dayEnd = lastPeriod?.timing.endMin ?? 16 * 60 + 30;

  return {
    firstBellTime: formatIst12Hour(firstStart - 10),
    firstStartTime: formatIst12Hour(firstStart),
    firstSubject: firstPeriod
      ? `${firstPeriod.slot.shortLabel} (${firstPeriod.slot.room})`
      : 'Lecture I',
    afterLunchBellTime: formatIst12Hour(afterLunchStart - 10),
    afterLunchStartTime: formatIst12Hour(afterLunchStart),
    afterLunchSubject: afterLunchPeriod
      ? `${afterLunchPeriod.slot.shortLabel} (${afterLunchPeriod.slot.room})`
      : 'After-Lunch Lecture',
    overTime: formatIst12Hour(dayEnd),
    dayName: dayRow.dayName,
    isOverNow: currentMins >= dayEnd,
  };
}

function buildBellEventObject(params: {
  kind: ClassBellKind;
  ymd: string;
  section: 'CSE-2' | 'CSE-8';
  dayName: string;
  startOrEndMin: number;
  minsUntil: number;
  slot: TimetableSlot;
}): ClassBellEvent {
  const { kind, ymd, section, dayName, startOrEndMin, minsUntil, slot } = params;
  const timeLabel = formatIst12Hour(startOrEndMin);
  const facultyPart = slot.faculty ? ` (${slot.faculty})` : '';
  const triggerKey = `ika_class_bell_${ymd}_${section}_${kind}`;

  if (kind === 'day_over') {
    return {
      kind,
      ymd,
      section,
      dayName,
      title: `🎉 Classes Over for Today (${timeLabel})`,
      body: `${section} ${dayName} lectures finished (${slot.shortLabel} ended). Alerts paused until tomorrow!`,
      timeLabel,
      subject: slot.shortLabel,
      room: slot.room,
      faculty: slot.faculty,
      vibratePattern: [300, 120, 180, 120, 300],
      soundKind: 'over',
      triggerKey,
      expiresAtMin: startOrEndMin + 2,
    };
  }

  const minLabel = minsUntil <= 1 ? '1 min' : `${minsUntil} mins`;
  return {
    kind,
    ymd,
    section,
    dayName,
    title:
      kind === 'first_class'
        ? `🔔 First Class in ${minLabel} (${timeLabel})`
        : `⏰ After-Lunch Class in ${minLabel} (${timeLabel})`,
    body: `${slot.shortLabel}${facultyPart} • Room ${slot.room}`,
    timeLabel,
    subject: slot.shortLabel,
    room: slot.room,
    faculty: slot.faculty,
    vibratePattern: [220, 110, 220, 110, 320],
    soundKind: 'upcoming',
    triggerKey,
    expiresAtMin: startOrEndMin,
  };
}

/**
 * Evaluates live IST time against section timetable windows:
 * - 10 mins before First Class (08:40–08:49 IST)
 * - 10 mins before After-Lunch Class (01:00–01:09 PM for CSE-2, 01:50–01:59 PM for CSE-8)
 * - Class Over Time at end of day (04:30–04:39 PM IST)
 */
export function evaluateClassBellEvent(
  sectionOrIsCse8: boolean | string,
  now = new Date()
): ClassBellEvent | null {
  const normalizedSec =
    typeof sectionOrIsCse8 === 'boolean'
      ? sectionOrIsCse8
        ? 'CSE-8'
        : 'CSE-2'
      : String(sectionOrIsCse8 || 'CSE-2').toUpperCase().trim();
  if (normalizedSec !== 'CSE-2' && normalizedSec !== 'CSE-8') return null;
  const isCSE8 = normalizedSec === 'CSE-8';

  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const year = ist.getFullYear();
  const month = ist.getMonth();
  const date = ist.getDate();
  const day = ist.getDay();
  const currentMins = ist.getHours() * 60 + ist.getMinutes();

  const currentHoliday = OFFICIAL_ACADEMIC_HOLIDAYS.find(
    (h) => h.year === year && h.month === month && date >= h.startDay && date <= h.endDay
  );
  if (currentHoliday || day === 0 || day === 6) return null;

  const section: 'CSE-2' | 'CSE-8' = isCSE8 ? 'CSE-8' : 'CSE-2';
  const schedule = isCSE8 ? CSE8_WEEKLY_SCHEDULE : CSE2_WEEKLY_SCHEDULE;
  const timings = isCSE8 ? CSE8_PERIOD_TIMINGS : CSE2_PERIOD_TIMINGS;
  const dayRow = schedule.find((r) => r.dayIndex === day);
  if (!dayRow) return null;

  const ymd = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
  const { firstPeriod, afterLunchPeriod, lastPeriod } = getBellPartsForDay(dayRow, timings);

  if (
    firstPeriod &&
    currentMins >= firstPeriod.timing.startMin - 10 &&
    currentMins < firstPeriod.timing.startMin
  ) {
    return buildBellEventObject({
      kind: 'first_class',
      ymd,
      section,
      dayName: dayRow.dayName,
      startOrEndMin: firstPeriod.timing.startMin,
      minsUntil: firstPeriod.timing.startMin - currentMins,
      slot: firstPeriod.slot,
    });
  }

  if (
    afterLunchPeriod &&
    currentMins >= afterLunchPeriod.timing.startMin - 10 &&
    currentMins < afterLunchPeriod.timing.startMin
  ) {
    return buildBellEventObject({
      kind: 'after_lunch',
      ymd,
      section,
      dayName: dayRow.dayName,
      startOrEndMin: afterLunchPeriod.timing.startMin,
      minsUntil: afterLunchPeriod.timing.startMin - currentMins,
      slot: afterLunchPeriod.slot,
    });
  }

  if (
    lastPeriod &&
    currentMins >= lastPeriod.timing.endMin &&
    currentMins < lastPeriod.timing.endMin + 10
  ) {
    return buildBellEventObject({
      kind: 'day_over',
      ymd,
      section,
      dayName: dayRow.dayName,
      startOrEndMin: lastPeriod.timing.endMin,
      minsUntil: 0,
      slot: lastPeriod.slot,
    });
  }

  return null;
}

export function buildPreviewClassBellEvent(
  isCSE8: boolean,
  kind: ClassBellKind,
  now = new Date()
): ClassBellEvent {
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const ymd = `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
  const section: 'CSE-2' | 'CSE-8' = isCSE8 ? 'CSE-8' : 'CSE-2';
  const schedule = isCSE8 ? CSE8_WEEKLY_SCHEDULE : CSE2_WEEKLY_SCHEDULE;
  const timings = isCSE8 ? CSE8_PERIOD_TIMINGS : CSE2_PERIOD_TIMINGS;
  const dayRow = schedule.find((r) => r.dayIndex === ist.getDay()) || schedule[0];
  const { firstPeriod, afterLunchPeriod, lastPeriod } = getBellPartsForDay(dayRow, timings);

  const period =
    kind === 'first_class' ? firstPeriod : kind === 'after_lunch' ? afterLunchPeriod : lastPeriod;
  const targetMin =
    kind === 'day_over'
      ? period?.timing.endMin ?? 16 * 60 + 30
      : period?.timing.startMin ?? (kind === 'first_class' ? 8 * 60 + 50 : 13 * 60 + 10);

  return buildBellEventObject({
    kind,
    ymd,
    section,
    dayName: dayRow.dayName,
    startOrEndMin: targetMin,
    minsUntil: kind === 'day_over' ? 0 : 10,
    slot: period?.slot || dayRow.slots[0],
  });
}

export interface AcademicRollerSlide {
  id: string;
  tag: string;
  icon: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  actionType: 'view' | 'chat' | 'open_upload' | 'camera';
  target: string;
  termTab?: 'all' | 'mt1' | 'mt2' | 'endterm';
}

export type WhatsAppUnicodeFontStyle =
  | 'sans_bold'
  | 'bold_serif'
  | 'italic_bold'
  | 'monospace'
  | 'small_caps';

const SMALL_CAPS_MAP: Record<string, string> = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
  j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
  s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ',
};

function convertAsciiRange(ch: string, upperBase: number, lowerBase: number, digitBase?: number): string {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) return String.fromCodePoint(upperBase + (code - 65));
  if (code >= 97 && code <= 122) return String.fromCodePoint(lowerBase + (code - 97));
  if (digitBase !== undefined && code >= 48 && code <= 57) return String.fromCodePoint(digitBase + (code - 48));
  return ch;
}

export function stylizeWhatsAppFont(text: string, style: WhatsAppUnicodeFontStyle): string {
  if (style === 'small_caps') {
    return Array.from(text)
      .map((ch) => SMALL_CAPS_MAP[ch.toLowerCase()] ?? ch)
      .join('');
  }
  const bases: Record<Exclude<WhatsAppUnicodeFontStyle, 'small_caps'>, [number, number, number?]> = {
    bold_serif: [0x1d400, 0x1d41a, 0x1d7ce],
    italic_bold: [0x1d468, 0x1d482],
    sans_bold: [0x1d5d4, 0x1d5ee, 0x1d7ec],
    monospace: [0x1d670, 0x1d68a, 0x1d7f6],
  };
  const [uBase, lBase, dBase] = bases[style];
  return Array.from(text)
    .map((ch) => convertAsciiRange(ch, uBase, lBase, dBase))
    .join('');
}

const FONT_STYLES_POOL: WhatsAppUnicodeFontStyle[] = [
  'sans_bold',
  'bold_serif',
  'italic_bold',
  'monospace',
  'small_caps',
];

let lastPromoSeedIdx = -1;

export function buildRandomBossPromoHookUrl(item: {
  id: string;
  title: string;
  targetSection?: string;
}): string {
  const shortTitle =
    item.title.length > 40 ? `${item.title.slice(0, 38).trim()}...` : item.title;
  const secTag =
    item.targetSection === 'CSE-2'
      ? 'CSE-2'
      : item.targetSection === 'CSE-8'
      ? 'CSE-8'
      : item.targetSection === 'CSE-12'
      ? 'CSE-12'
      : 'ABES CSE';

  const promoTemplates: Array<{ badge: string; headline: string; body: string }> = [
    {
      badge: '🎓 NEW ON PORTAL • END-SEM PYQs',
      headline: `All 10 Subjects End-Term PYQs Live Ho Gaye!`,
      body: `Portal par naya End-Term PYQs Vault (Maths, C++, Physics, BEE, Electronics, EVS, Mech, AI PDFs) + "${shortTitle}" add ho gaya hai:`,
    },
    {
      badge: '🏛️ END-SEM UPDATE • 1-TAP SOLVER',
      headline: `End-Sem Papers + Hinglish AI Sheet Solver`,
      body: `Portal par naye End-Sem last-year PDFs + question sheet poora solve karne wala AI Solver & "${shortTitle}" live hai:`,
    },
    {
      badge: '🧭 NEW DROP • CABIN PHOTOS + END-SEM',
      headline: `5-Block Teacher Cabins & End-Sem Papers Added`,
      body: `Exam se pehle teachers ke real cabins ki photos, End-Sem PYQ pack aur latest "${shortTitle}" portal par open karo:`,
    },
    {
      badge: '🔥 NEWLY INTRODUCED ON ikA HUB',
      headline: `${secTag} End-Term Pack + Real-Time Study AI`,
      body: `Naya End-Term Papers Hub (All/MT-1/MT-2/End-Term tabs) + "${shortTitle}" abhi portal par drop hua hai:`,
    },
    {
      badge: '📚 EXAM CRUNCH • JUST ADDED',
      headline: `Last-Year End-Sem PDFs + Instant Notes Vault`,
      body: `Whatsapp scroll chhodo — portal par naye End-Sem question papers, syllabus, cabins aur "${shortTitle}" 1 tap par hai:`,
    },
    {
      badge: '⚡ FRESH PORTAL DROP',
      headline: `End-Sem Revision Hub + Hinglish AI Solver`,
      body: `Portal par naya End-Term PYQ collection + step-by-step AI solver aur "${shortTitle}" sabke liye unlock hai:`,
    },
  ];

  let idx = Math.floor(Math.random() * promoTemplates.length);
  if (promoTemplates.length > 1 && idx === lastPromoSeedIdx) {
    idx = (idx + 1) % promoTemplates.length;
  }
  lastPromoSeedIdx = idx;

  const fontStyle =
    FONT_STYLES_POOL[Math.floor(Math.random() * FONT_STYLES_POOL.length)];
  const tpl = promoTemplates[idx];
  const styledHeader = stylizeWhatsAppFont(tpl.headline, fontStyle);
  const styledSiteName = stylizeWhatsAppFont('ikA Campus Hub', fontStyle);

  const msg = [
    `${tpl.badge}`,
    styledHeader,
    tpl.body,
    `👉 ${styledSiteName}: https://ki-world.vercel.app`,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

export function buildBossWhatsAppUrls(item: {
  id: string;
  title: string;
  badge?: string;
  fileName: string;
  targetSection?: string;
  uploadedAt?: string;
}): { fullNoticeUrl: string; hookTeaserUrl: string } {
  const secLabel =
    item.targetSection === 'CSE-2'
      ? 'CSE-2'
      : item.targetSection === 'CSE-8'
      ? 'CSE-8'
      : item.targetSection === 'CSE-12'
      ? 'CSE-12'
      : 'All CSE Sections';
  const directFileLink = `https://ki-world.vercel.app/?open=shared&fileId=${encodeURIComponent(item.id)}`;
  const fullMsg = [
    '📂 *New File Uploaded on ikA Campus Hub!* 🔥',
    '',
    `📄 *File:* ${item.title}${item.badge ? ` (${item.badge})` : ''}`,
    `📁 *Name:* ${item.fileName}`,
    `🎓 *For:* ${secLabel}`,
    item.uploadedAt ? `⏰ *Uploaded:* ${item.uploadedAt}` : '',
    '',
    'Direct file location par open karein (Shared Files):',
    `👉 ${directFileLink}`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    fullNoticeUrl: `https://wa.me/?text=${encodeURIComponent(fullMsg)}`,
    hookTeaserUrl: buildRandomBossPromoHookUrl(item),
  };
}

export interface RollerUploadSummary {
  id: string;
  tile: string;
  title: string;
  fileName: string;
  badge?: string;
  uploadedAt?: string;
  uploadedAtMs?: number;
  targetSection?: string;
}

function getIstYmdFromDate(d: Date): string {
  const ist = new Date(d.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  return `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
}

/** Builds live daily-updated Academic Help + Uploaded Files slides (updates automatically on upload/delete & day change). */
export function buildAcademicRollerSlides(params: {
  pulse: LiveAcademicPulse;
  liveClass: LiveClassStatus;
  section: string;
  visibleUploads: RollerUploadSummary[];
  endTermCycle?: number;
}): AcademicRollerSlide[] {
  const { pulse, liveClass, section, visibleUploads, endTermCycle = 0 } = params;
  const slides: AcademicRollerSlide[] = [];
  const todayIstYmd = pulse.istYmd || 'live';
  const customUploads = visibleUploads.filter((u) => !u.id.startsWith('up-seed-'));
  const seedUploads = visibleUploads.filter((u) => u.id.startsWith('up-seed-'));

  const endTermSlide: AcademicRollerSlide = {
    id: 'coe-endterm-notice-jan2027',
    tag: 'DATESHEET',
    icon: '🎓',
    title: `End-Term Datesheet Out (Jan 16–29, 2:30–4:30 PM) • Make-Up Jan 4–11`,
    subtitle: 'COE Ref 051/052 (28 Dec 2026) • Subject-wise PYQs, MT-1/2 & Dates Ready inside Papers Hub',
    ctaLabel: 'Open Papers ↗',
    actionType: 'view',
    target: 'papers',
    termTab: 'endterm',
  };

  // 1. Live Active Shared Uploads (ALL current non-seed uploads; deleted items vanish immediately!)
  customUploads.slice(0, 20).forEach((u) => {
    const uploadedToday =
      Boolean(pulse.istYmd) &&
      typeof u.uploadedAtMs === 'number' &&
      u.uploadedAtMs > 0 &&
      getIstYmdFromDate(new Date(u.uploadedAtMs)) === pulse.istYmd;
    slides.push({
      id: `upload-${u.id}`,
      tag: uploadedToday ? 'TODAY UPLOAD' : 'NEW UPLOAD',
      icon: '📂',
      title: `${u.title}${u.badge ? ` (${u.badge})` : ''}`,
      subtitle: `${u.fileName}${u.uploadedAt ? ` • ${u.uploadedAt}` : ''} • Tap to open in Shared Files`,
      ctaLabel: 'In Shared Files ↓',
      actionType: 'open_upload',
      target: u.id,
    });
  });

  // 2. Live Class & Today's Daily Date / Schedule (updates daily at 00:00 IST)
  const shortDayLabel = `${pulse.dayName.slice(0, 3).toUpperCase()} • ${pulse.istDateStr.split(' ').slice(0, 2).join(' ')}`;
  slides.push({
    id: `live-class-${todayIstYmd}`,
    tag: 'LIVE CLASS',
    icon: '⏰',
    title: `${section} (${shortDayLabel}): ${liveClass.text}${liveClass.room ? ` • ${liveClass.room}` : ''}`,
    subtitle:
      section === 'CSE-8'
        ? `${pulse.dayName} schedule (w.e.f. 28.10.2026) • Updates every day automatically`
        : section === 'CSE-2'
        ? `${pulse.dayName} schedule (TM-07 • w.e.f. 08.12.2026) • Single slots & PDF`
        : `Common B.Tech 1st Year CSE Academic Pulse • Shared Notes & End-Sem PYQs`,
    ctaLabel: 'Time Table ↗',
    actionType: 'view',
    target: 'timetable',
  });

  // 3. Daily Academic Countdown / Assessment Phase (refreshes every day!)
  slides.push({
    id: `academic-pulse-${todayIstYmd}`,
    tag: 'DAILY PULSE',
    icon: '📅',
    title: `${pulse.dayName}, ${pulse.istDateStr}: ${pulse.headline}`,
    subtitle: pulse.upcomingHoliday ? `${pulse.subline} • Next Holiday: ${pulse.upcomingHoliday}` : pulse.subline,
    ctaLabel: 'Calendar & Dates ↗',
    actionType: 'view',
    target: 'timetable',
  });

  // 4. Key Active Seed Study PDFs (only those not deleted!)
  seedUploads.slice(0, 4).forEach((u) => {
    slides.push({
      id: `upload-${u.id}`,
      tag: 'STUDY PDF',
      icon: '📄',
      title: `${u.title}${u.badge ? ` (${u.badge})` : ''}`,
      subtitle: `${u.fileName} • Verified PDF in Shared Files`,
      ctaLabel: 'In Shared Files ↓',
      actionType: 'open_upload',
      target: u.id,
    });
  });

  // 6. Zero-Ad Free Music Hook (Unlimited Playlists + Taste Mix + Loop + Queue + Offline Cache)
  slides.push({
    id: 'spotify-killer-music',
    tag: 'FREE MUSIC',
    icon: '🎧',
    title: 'Zero-Ad Music Studio: Unlimited Playlists, Original-Singer Search & Taste Mix',
    subtitle: 'Offline cached songs, Repeat Off/All/1, Up-Next Queue, Sleep Timer & Peak Chorus Drop',
    ctaLabel: 'Open Studio 🎵',
    actionType: 'view',
    target: 'playlists',
  });

  // 7. AI Photo / PDF Homework Solver
  slides.push({
    id: 'ai-snap',
    tag: 'AI SOLVER',
    icon: '📸',
    title: 'Snap Photo or Attach Any Question / Handwritten Note / PDF',
    subtitle: 'Gemini solves numericals, circuits & code step-by-step in clean Hinglish',
    ctaLabel: 'Snap / Solve →',
    actionType: 'camera',
    target: 'camera',
  });

  // 7. All 10 Solved Question Papers Archive
  slides.push({
    id: 'solved-papers',
    tag: 'PAST PAPERS',
    icon: '📄',
    title: 'All 10 Subjects Question Papers + Step-by-Step Solved Keys',
    subtitle: 'Maths, Physics, C++, BEE, EVS, AI, Electronics, Mech, DT & Soft Skills (PUE / End-Sem prep)',
    ctaLabel: 'Solved Papers ↗',
    actionType: 'view',
    target: 'papers',
    termTab: 'all',
  });

  // 8. 75% Safe Bunk + SGPA Suite
  slides.push({
    id: 'bunk-sgpa',
    tag: 'CALCULATOR',
    icon: '🛡️',
    title: '75% Attendance Safe Bunk Buffer & Autonomous 100-Mark SGPA Predictor',
    subtitle: 'Check exact End-Sem marks needed for 8 / 9 / 10 SGPA & safe bunks left',
    ctaLabel: 'Calculate Now ↗',
    actionType: 'view',
    target: 'bunk_sgpa',
  });

  // Position End-Term slide at #1 on cycle 0, then +1 on every full cycle wrap (pos 2, 3, 4...)
  const totalSlots = slides.length + 1;
  const insertPos = Math.max(0, Math.floor(endTermCycle)) % totalSlots;
  slides.splice(insertPos, 0, endTermSlide);

  return slides;
}

/**
 * Detects whether an uploaded file or resource belongs in the Assignment Tracker tile.
 * Surfaces assignment/lab-sheet uploads in the Assignments tile even if initially uploaded under Home, Papers, or All.
 */
export function isAssignmentUpload(item: {
  tile?: string;
  badge?: string;
  title?: string;
  fileName?: string;
  keywords?: string[];
}): boolean {
  if (item.tile === 'personal_cards') return false;
  if (item.tile === 'assignments' || item.tile === 'all') return true;
  if ((item.badge || '').trim().toLowerCase() === 'assignment') return true;

  const haystack = [
    item.title || '',
    item.fileName || '',
    ...(Array.isArray(item.keywords) ? item.keywords : []),
  ]
    .join(' ')
    .toLowerCase();

  return /\b(assignment|assignments|assgn|asgn|homework|lab\s*sheet|tutorial\s*sheet)\b/i.test(haystack);
}

export type AcademicSubjectGroup = 'electrical' | 'electronics';

/**
 * Maps ABES 1st-year section codes to their official subject group per COE Ref 051/052 datesheets:
 * - Electrical Group: CSE-1..7, AIML, ELCE/EE, DS
 * - Electronics Group: CSE-8..15, ECE, ME, CE
 */
export function resolveAcademicGroup(section?: string | null): AcademicSubjectGroup {
  const s = String(section || '').trim().toUpperCase();
  if (!s) return 'electrical';
  const cseNum = s.match(/^(?:CSE|CS)[\s\-_]*(\d+)$/);
  if (cseNum) {
    return parseInt(cseNum[1], 10) >= 8 ? 'electronics' : 'electrical';
  }
  if (/^(?:ECE|ENC|ME|MECH|CE|CIVIL)\b/.test(s)) return 'electronics';
  return 'electrical';
}

const ELECTRICAL_ONLY_SUBJECT_IDS = new Set(['physics', 'bee', 'evs', 'ai']);
const ELECTRONICS_ONLY_SUBJECT_IDS = new Set(['electronics', 'mech', 'mechanical', 'dt', 'dt_ss', 'softskills']);

/** Returns true if a subject/folder ID is studied by the student's group (common subjects return true for both). */
export function isSubjectInAcademicGroup(subjectId: string, group: AcademicSubjectGroup): boolean {
  const id = String(subjectId || '').trim().toLowerCase();
  if (group === 'electrical') return !ELECTRONICS_ONLY_SUBJECT_IDS.has(id);
  return !ELECTRICAL_ONLY_SUBJECT_IDS.has(id);
}

export type UploadFolderId =
  | 'physics'
  | 'maths'
  | 'cpp'
  | 'ai'
  | 'bee'
  | 'electronics'
  | 'evs'
  | 'mechanical'
  | 'web_design'
  | 'dt_ss'
  | 'notices'
  | 'timetable'
  | 'assignments'
  | 'campus'
  | 'general';

export interface UploadFolderMeta {
  id: UploadFolderId;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
}

export const UPLOAD_FOLDER_DEFS: UploadFolderMeta[] = [
  { id: 'physics', label: 'Physics', shortLabel: 'Physics', icon: '⚛️', description: 'Applied Physics notes, optics, quantum & solved sheets' },
  { id: 'maths', label: 'Mathematics (FLAS)', shortLabel: 'Maths FLAS', icon: '📐', description: 'Linear algebra, calculus, matrices & formula sheets' },
  { id: 'cpp', label: 'C++ & Programming', shortLabel: 'C++ / Code', icon: '💻', description: '25CS101 C++ assignments, loops, flowcharts & code' },
  { id: 'ai', label: 'Essentials of AI', shortLabel: 'Ess. of AI', icon: '🤖', description: 'Artificial Intelligence units, search & solved Qs' },
  { id: 'bee', label: 'Electrical (BEE)', shortLabel: 'Electrical BEE', icon: '⚡', description: '25EL101 KCL/KVL, RLC resonance & transformers' },
  { id: 'electronics', label: 'Electronics (ECE)', shortLabel: 'Electronics', icon: '🔌', description: 'Diodes, BJTs, op-amps, digital gates & ECE lab' },
  { id: 'evs', label: 'EVS & Sustainability', shortLabel: 'EVS', icon: '🌿', description: '25AS103 ecology, pollution control & environment' },
  { id: 'mechanical', label: 'Mechanical & CAD', shortLabel: 'Mech & CAD', icon: '⚙️', description: 'Thermodynamics, engineering drawing & AutoCAD' },
  { id: 'web_design', label: 'Web Designing (HTML/CSS)', shortLabel: 'Web Design', icon: '🌐', description: 'HTML, CSS, Flexbox, Responsive Grid & WEBD lab' },
  { id: 'dt_ss', label: 'Design Thinking & Soft Skills', shortLabel: 'DT & Soft Skills', icon: '🎨', description: 'Design Thinking, empathy maps & Soft Skills' },
  { id: 'notices', label: 'Notices, Exams & Syllabus', shortLabel: 'Notices & Exams', icon: '🏛️', description: 'COE circulars, exam forms, datesheets & syllabus' },
  { id: 'timetable', label: 'Timetables & Schedules', shortLabel: 'Time Tables', icon: '⏰', description: 'Section timetables, room maps & revised schedules' },
  { id: 'assignments', label: 'General Assignments & Labs', shortLabel: 'Assignments', icon: '📝', description: 'Cross-subject lab sheets & homework submissions' },
  { id: 'campus', label: 'Campus, Events & Media', shortLabel: 'Campus & Events', icon: '🎪', description: 'Placement, canteen, hostel, fests & media files' },
  { id: 'general', label: 'General Study & Shared', shortLabel: 'General', icon: '📂', description: 'Other shared documents & uncategorized files' },
];

const FOLDER_ID_SET = new Set<string>(UPLOAD_FOLDER_DEFS.map((f) => f.id));

/** Normalizes any string / Gemini folder label to a canonical UploadFolderId. */
export function normalizeUploadFolderId(raw?: string | null): UploadFolderId | null {
  if (!raw) return null;
  const val = raw.trim().toLowerCase();
  if (FOLDER_ID_SET.has(val)) return val as UploadFolderId;
  if (/physic|optics|quantum|maxwell|laser/.test(val)) return 'physics';
  if (/math|flas|calculus|matrix|matrices|algebra/.test(val)) return 'maths';
  if (/c\+\+|\bcpp\b|program|coding|25cs101|\bdsa\b/.test(val)) return 'cpp';
  if (/\bai\b|artificial intelligence|ess\.?\s*of\s*ai|machine learning/.test(val)) return 'ai';
  if (/\bbee\b|electrical|kirchhoff|25el101|transformer|circuit/.test(val)) return 'bee';
  if (/electronic|\bece\b|diode|transistor|op-?amp|digital/.test(val)) return 'electronics';
  if (/\bevs\b|environment|sustain|ecology|25as103/.test(val)) return 'evs';
  if (/mech|\bcad\b|thermo|autocad|drawing/.test(val)) return 'mechanical';
  if (/web|html|css|webd|frontend|flexbox|25wd/.test(val)) return 'web_design';
  if (/design thinking|soft skill|\bdt\b|web_dt_ss/.test(val)) return 'dt_ss';
  if (/notice|circular|\bcoe\b|exam form|datesheet|syllabus|calendar|holiday/.test(val)) return 'notices';
  if (/time\s*table|schedule|tm-?07|period/.test(val)) return 'timetable';
  if (/assign|lab\s*sheet|homework|tutorial/.test(val)) return 'assignments';
  if (/campus|canteen|hostel|placement|event|fest|club|media|music|cabin|market/.test(val)) return 'campus';
  return null;
}

export function getUploadFolderMeta(folderId?: string | null): UploadFolderMeta {
  const norm = normalizeUploadFolderId(folderId) || 'general';
  return UPLOAD_FOLDER_DEFS.find((f) => f.id === norm) || UPLOAD_FOLDER_DEFS[UPLOAD_FOLDER_DEFS.length - 1];
}

/**
 * Classifies an uploaded file into a canonical content-based folder using
 * explicit folder choice, Gemini-extracted summary/keywords/text, filename, title, and tile.
 */
export function resolveUploadFolder(item: {
  folder?: string;
  tile?: string;
  badge?: string;
  title?: string;
  description?: string;
  aiSummary?: string;
  extractedText?: string;
  fileName?: string;
  fileType?: string;
  keywords?: string[];
}): UploadFolderId {
  const explicit = normalizeUploadFolderId(item.folder);
  if (explicit && explicit !== 'general') return explicit;

  const highText = [item.title || '', item.fileName || ''].join(' ').toLowerCase();
  const midText = [
    ...(Array.isArray(item.keywords) ? item.keywords : []),
    item.description || '',
    item.badge || '',
  ]
    .join(' ')
    .toLowerCase();
  const bodyText = [item.aiSummary || '', item.extractedText || ''].join(' ').toLowerCase();

  const scoreByPatterns = (patterns: RegExp[], weightScale = 1): number => {
    let score = 0;
    for (const re of patterns) {
      if (re.test(highText)) score += 4 * weightScale;
      if (re.test(midText)) score += 2.5 * weightScale;
      if (re.test(bodyText)) score += 1.5 * weightScale;
    }
    return score;
  };

  const scores: Record<Exclude<UploadFolderId, 'general'>, number> = {
    physics: scoreByPatterns([
      /\bphysics\b/i,
      /\b25ph\d*\b/i,
      /\b(optics|laser|quantum|diffraction|interference|relativity|maxwell|gauss|compton|heisenberg|schrodinger|displacement current|fiber optics|electromagnetism)\b/i,
    ]),
    maths: scoreByPatterns([
      /\b(maths?|mathematics|flas|25bs\d*|25mt\d*)\b/i,
      /\b(matrix|matrices|eigen|calculus|differential|integral|fourier|laplace|taylor|maclaurin|leibnitz|jacobian|vector calculus|linear algebra)\b/i,
    ]),
    cpp: scoreByPatterns([
      /(?:c\+\+|\bcpp\b|\b25cs101\b)/i,
      /\b(programming in c|loop|while loop|do-while|armstrong|palindrome|pyramid|pointer|recursion|flowchart|algorithm|array|switch-case|struct)\b/i,
    ]),
    ai: scoreByPatterns([
      /\b(essentials of ai|ess\.?\s*of\s*ai|artificial intelligence|25ai\d*)\b/i,
      /\b(machine learning|deep learning|neural|heuristic|prolog|turing|intelligent agent|bfs|dfs)\b/i,
      /\bai\b/i,
    ]),
    bee: scoreByPatterns([
      /\b(bee|electrical engineering|electrical|25el101|25el\d*)\b/i,
      /\b(kirchhoff|kcl|kvl|thevenin|norton|superposition|rlc|resonance|quality factor|phasor|transformer|nodal analysis|mesh analysis|ac circuit|dc circuit|power factor)\b/i,
    ]),
    electronics: scoreByPatterns([
      /\b(electronics|\bece\b|25ec\d*)\b/i,
      /\b(diode|zener|rectifier|bjt|transistor|mosfet|op-?amp|logic gate|flip.?flop|k-?map|semiconductor|cro)\b/i,
    ]),
    evs: scoreByPatterns([
      /\b(evs|environment|environmental|sustainability|25as103|25ev\d*)\b/i,
      /\b(ecology|ecosystem|biodiversity|pollution|greenhouse|ozone|acid rain|renewable|watershed)\b/i,
    ]),
    mechanical: scoreByPatterns([
      /\b(mechanical|mech|autocad|25me\d*)\b/i,
      /\b(thermodynamics|ic engine|refrigeration|welding|casting|orthographic|isometric|engineering drawing|\bcad\b)\b/i,
    ]),
    web_design: scoreByPatterns([
      /\b(web design|web designing|web development|webd|html5?|css3?|25wd\d*)\b/i,
      /\b(flexbox|css grid|stylesheet|media queries|responsive design|navbar|div tags|inline-block|rowspan|colspan|product card)\b/i,
    ]),
    dt_ss: scoreByPatterns([
      /\b(design thinking|soft skills|25ss\d*)\b/i,
      /\b(empathy map|ideation|prototype|communication skills|group discussion|presentation)\b/i,
      /\bdt\b/i,
    ]),
    notices: scoreByPatterns([
      /\b(controller of examinations?|\bcoe\b|official notice|circular|exam(?:ination)? form|date\s*sheet|admit card|academic calendar|btech syllabus|\bsyllabus\b|holiday list)\b/i,
      /\b(end[\s-]*term|end[\s-]*sem|erp portal|sessional and practical|formalities|hods|revised|aktu)\b/i,
      /\b(notice|official)\b/i,
    ]),
    timetable: scoreByPatterns([
      /\b(time[\s-]*table|tm-?07|w\.e\.f|class schedule|room no)\b/i,
    ]),
    assignments: 0,
    campus: scoreByPatterns([
      /\b(canteen|cafeteria|hostel|mess|placement|internship|hackathon|fest|club|cabin|faculty cabin|marketplace)\b/i,
    ]),
  };

  if (item.tile === 'timetable' || (item.badge || '').toLowerCase() === 'schedule') {
    scores.timetable += 5;
  }
  if (['Notice', 'Official'].includes((item.badge || '').trim())) {
    scores.notices += 4;
  }
  if (['canteen', 'placement', 'marketplace', 'cabin', 'faculty', 'playlists'].includes(item.tile || '')) {
    scores.campus += 5;
  }
  if (/\.(html?|css)$/i.test(item.fileName || '')) {
    scores.web_design += 6;
  } else if (item.fileType === 'code' || /\.(cpp|c|h|py|java|js|ts|tsx)$/i.test(item.fileName || '')) {
    scores.cpp += 4;
  }

  let bestId: UploadFolderId = 'general';
  let bestScore = 0;
  for (const [id, sc] of Object.entries(scores) as Array<[Exclude<UploadFolderId, 'general'>, number]>) {
    if (sc > bestScore) {
      bestScore = sc;
      bestId = id;
    }
  }

  if (bestScore >= 1.5) {
    return bestId;
  }

  if (isAssignmentUpload(item)) {
    return 'assignments';
  }
  if ((item.badge || '').trim().toLowerCase() === 'exam') {
    return 'notices';
  }
  if ((item.badge || '').trim().toLowerCase() === 'media') {
    return 'campus';
  }

  return 'general';
}

export interface InAppDocumentPayload {
  url: string;
  downloadUrl?: string;
  title: string;
  fileName: string;
  mimeType?: string;
  uploadId?: string;
  isAssignment?: boolean;
  dueDate?: string;
}

/**
 * Opens any PDF, image, or document inside the safe in-app viewer modal so
 * mobile PWA/Home-Screen back gestures close the document instead of closing the app.
 */
export function openInAppDocument(payload: InAppDocumentPayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<InAppDocumentPayload>('ika:open-document', { detail: payload }));
}
