/**
 * Verified campus faculty portrait & cabin photo tags for chat replies.
 * Only references assets confirmed to exist inside /public.
 */

export interface FacultyPhotoSpec {
  id: string;
  name: string;
  matchQuery: RegExp;
  portraits: Array<{ alt: string; src: string }>;
  cabinPhotos?: Array<{ alt: string; src: string }>;
}

const FACULTY_PHOTO_SPECS: FacultyPhotoSpec[] = [
  {
    id: 'prerna',
    name: 'Dr. Prerana Mohapatra',
    matchQuery: /\b(prerna|prerana|mohapatra|prm)\b/i,
    portraits: [
      { alt: 'Dr. Prerana Mohapatra (Profile)', src: '/prerna1.jpeg' },
      { alt: 'Dr. Prerana Mohapatra (Campus)', src: '/prerna2.jpeg' },
    ],
    cabinPhotos: [
      { alt: 'Aryabhatta 3F EEE Dept Entrance', src: '/cabins/aryabhatta-3f-eee-door.jpg' },
      { alt: 'Dr. Prerana Mohapatra Cabin Desk', src: '/cabins/aryabhatta-3f-prerna-desk.jpg' },
    ],
  },
  {
    id: 'divyanshi',
    name: 'Dr. Divyanshi Sharma',
    matchQuery: /\b(divyanshi|dsh)\b/i,
    portraits: [
      { alt: 'Dr. Divyanshi Sharma (Profile)', src: '/divyanshi1.jpeg' },
      { alt: 'Dr. Divyanshi Sharma (At Desk)', src: '/divyanshi2.jpeg' },
    ],
  },
  {
    id: 'shivam',
    name: 'Prof. Shivam Mittal',
    matchQuery: /\b(shivam\s*mittal|shivam\s*(?:sir|prof|professor|faculty|teacher)|(?:sir|prof|professor|faculty|teacher)\s*shivam)\b/i,
    portraits: [{ alt: 'Prof. Shivam Mittal', src: '/shivam.jpeg' }],
  },
  {
    id: 'vimal',
    name: 'Prof. Vimal Srivastava',
    matchQuery: /\b(vimal|srivastava|vsv)\b/i,
    portraits: [
      { alt: 'Prof. Vimal Srivastava (Formal)', src: '/vimal1.jpeg' },
      { alt: 'Prof. Vimal Srivastava (Chill Mode)', src: '/vimal2.jpeg' },
    ],
  },
  {
    id: 'kartika',
    name: 'Dr. Kartika Maheshwari',
    matchQuery: /\b(kartika|maheshwari)\b|\bkm\s*(?:mam|maam|ma'am|madam|faculty|teacher|prof)\b/i,
    portraits: [{ alt: 'Dr. Kartika Maheshwari', src: '/kartika.jpeg' }],
  },
  {
    id: 'shailja',
    name: 'Ms. Shailja Varshney',
    matchQuery: /\b(shailja|varshney|shv)\b/i,
    portraits: [
      { alt: 'Ms. Shailja Varshney (Campus)', src: '/shailja1.jpeg' },
      { alt: 'Ms. Shailja Varshney (Look)', src: '/shailja2.jpeg' },
    ],
    cabinPhotos: [
      { alt: 'KC 3F Cabin Door (Opp. Physics Lab)', src: '/cabins/kc3-physics-front.jpg' },
    ],
  },
  {
    id: 'rahul',
    name: 'Mr. Rahul Singh',
    matchQuery: /\b(rahul\s*singh|rahul\s*(?:sir|prof|professor|faculty|teacher|mentor|cabin)|(?:sir|prof|professor|faculty|teacher|mentor|cabin)\s*rahul)\b/i,
    portraits: [{ alt: 'Mr. Rahul Singh', src: '/rahul_singh.jpeg' }],
    cabinPhotos: [
      { alt: 'Aryabhatta 1F Cabin Door', src: '/cabins/aryabhatta-1f-door.jpg' },
      { alt: 'Mr. Rahul Singh Desk', src: '/cabins/aryabhatta-1f-rahul-desk.jpg' },
    ],
  },
  {
    id: 'shreya',
    name: 'Ms. Shreya Sahani',
    matchQuery: /\b(shreya\s*(?:sahani|sahini|mam|maam|ma'am|webd|web)|sahani|sahini)\b/i,
    portraits: [{ alt: 'Ms. Shreya Sahani Cabin (KC Ground Floor Opp. CCPD)', src: '/cabins/kc-ground-shreya-webd.jpg' }],
  },
];

const CABIN_INTENT_RX = /\b(cabin|office|desk|floor|block|room|kahan|kaha|where|location|landmark|milenge|milengi)\b/i;
const ALL_FACULTY_RX = /\b(all\s+faculty|all\s+teachers?|faculty\s+list|faculty\s+profiles?|sab\s+teachers?|saare\s+teachers?|sare\s+teachers?|cse[\s\-]*2\s+faculty|cse[\s\-]*2\s+teachers?)\b/i;
const NON_FACULTY_SOLVE_RX = /\b(solve|numerical|assignment|derive|derivation|program|code|calculate|equation|matrix|eigen|kirchhoff|kcl|kvl|rlc|transformer|meissner|pyq|end[\s\-]*term)\b/i;

/**
 * Prepends verified markdown photo tags for any professor explicitly asked about in chat,
 * avoiding duplicates and never polluting pure numerical/assignment solver replies.
 */
export function attachFacultyPhotosIfRelevant(rawQuery: string, reply: string): string {
  const q = (rawQuery || '').trim();
  if (!q || !reply) return reply;

  const asksCabin = CABIN_INTENT_RX.test(q);
  const asksAllFaculty = ALL_FACULTY_RX.test(q);
  const matchedSpecs = FACULTY_PHOTO_SPECS.filter((s) => s.matchQuery.test(q));

  // Do not attach portraits on pure solve/assignment requests unless user explicitly named the professor
  if (matchedSpecs.length === 0 && (!asksAllFaculty || NON_FACULTY_SOLVE_RX.test(q))) {
    return reply;
  }

  const chosenPhotos: Array<{ alt: string; src: string }> = [];
  if (matchedSpecs.length > 0) {
    for (const spec of matchedSpecs.slice(0, 3)) {
      if (asksCabin && spec.cabinPhotos && spec.cabinPhotos.length > 0) {
        spec.portraits.slice(0, 1).forEach((p) => chosenPhotos.push(p));
        spec.cabinPhotos.forEach((c) => chosenPhotos.push(c));
      } else {
        spec.portraits.forEach((p) => chosenPhotos.push(p));
      }
    }
  } else if (asksAllFaculty) {
    for (const spec of FACULTY_PHOTO_SPECS) {
      if (spec.portraits[0]) chosenPhotos.push(spec.portraits[0]);
    }
  }

  const missing = chosenPhotos.filter((p) => !reply.includes(p.src));
  if (missing.length === 0) return reply;

  const imageLine = missing.map((p) => `![${p.alt}](${p.src})`).join(' ');
  return `${imageLine}\n\n${reply}`;
}
