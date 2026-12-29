/**
 * Pure, browser-safe smart file intent & strict upload retrieval engine.
 * Used identically by /api/chat, lib/uploadStore, and FoldersExplorer so students
 * NEVER receive unrelated files or hallucinated solutions when requesting an uploaded file.
 */

export interface SearchableUploadItem {
  id: string;
  tile: string;
  folder?: string;
  title: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  aiSummary?: string;
  extractedText?: string;
  fileName: string;
  fileType?: string;
  targetSection?: string;
  uploadedAtMs?: number;
}

export type ResourceKind =
  | 'experiment'
  | 'assignment'
  | 'unit'
  | 'lecture'
  | 'tutorial'
  | 'sheet'
  | 'set'
  | 'paper'
  | 'chapter';

export interface ResourceRef {
  kind: ResourceKind;
  num: number;
  raw: string;
}

export type FileQueryMode =
  | 'fetch_exact_file'
  | 'solve_or_explain'
  | 'list_files'
  | 'general';

export interface FileQueryIntent {
  mode: FileQueryMode;
  requestedRefs: ResourceRef[];
  subjectTokens: string[];
  allContentTokens: string[];
  wantsPdfOrFile: boolean;
  wantsSolutionDoc: boolean;
  wantsNotesDoc: boolean;
  wantsQuestionBank: boolean;
  wantsExperimentCategory: boolean;
  wantsAssignmentCategory: boolean;
  wantsPaperCategory: boolean;
  wantsPersonalCards: boolean;
  isListAll: boolean;
  isRepeatRequest: boolean;
}

export interface FileRefMatchMeta {
  /** True when the matched file is a combined/range/multi-item pack (e.g. "Experiments 6 to 10"). */
  matchedViaRange: boolean;
  /** Human label for the covering range/list, e.g. "Experiments 6–10" or "Assignments 2, 3". */
  coveringLabel?: string;
  /** True when matched inside PDF/doc extractedText rather than title/filename/keywords. */
  matchedViaBody?: boolean;
}

export interface FileMatchResult<T extends SearchableUploadItem> {
  exactMatches: T[];
  nearMatches: T[];
  /** Files containing the exact requested number(s) under a different subject (e.g., CSS 6–10 when user asked HTML Exp 8). */
  otherSubjectContainingMatches: T[];
  /** Per-file metadata (keyed by item.id) explaining whether the file is a combined range pack. */
  matchMetaById: Record<string, FileRefMatchMeta>;
  missingRefs: ResourceRef[];
  intent: FileQueryIntent;
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1, first: 1,
  two: 2, second: 2,
  three: 3, third: 3,
  four: 4, fourth: 4,
  five: 5, fifth: 5,
  six: 6, sixth: 6,
  seven: 7, seventh: 7,
  eight: 8, eighth: 8,
  nine: 9, ninth: 9,
  ten: 10, tenth: 10,
  eleven: 11, eleventh: 11,
  twelve: 12, twelfth: 12,
  thirteen: 13, thirteenth: 13,
  fourteen: 14, fourteenth: 14,
  fifteen: 15, fifteenth: 15,
  sixteen: 16, sixteenth: 16,
  seventeen: 17, seventeenth: 17,
  eighteen: 18, eighteenth: 18,
  nineteen: 19, nineteenth: 19,
  twenty: 20, twentieth: 20,
};

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'by', 'as', 'be', 'is', 'are', 'was',
  'were', 'for', 'from', 'with', 'into', 'this', 'that', 'these', 'those', 'it', 'its', 'my', 'me',
  'we', 'us', 'our', 'you', 'your', 'him', 'her', 'they', 'them', 'any', 'some', 'all', 'both',
  'show', 'find', 'search', 'get', 'give', 'send', 'share', 'provide', 'bring', 'need', 'want',
  'open', 'link', 'url', 'download', 'tell', 'about', 'what', 'which', 'where', 'when', 'why',
  'who', 'how', 'can', 'could', 'would', 'please', 'plz', 'pls', 'kindly', 'just', 'only',
  'also', 'very', 'more', 'again', 'here', 'there', 'now', 'today', 'file', 'files', 'upload',
  'uploaded', 'uploads', 'pdf', 'pdfs', 'doc', 'docs', 'document', 'documents', 'image', 'photo',
  'pic', 'attachment', 'attached', 'material', 'resource', 'resources', 'folder', 'folders',
  'sheet', 'sheets', 'notes', 'note', 'solution', 'solutions', 'solved', 'answer', 'answers',
  'explain', 'explanation', 'example', 'examples', 'meaning', 'define', 'definition', 'solve',
  'question', 'questions', 'bank', 'hindi', 'hinglish', 'english', 'simple', 'step', 'steps',
  'detail', 'details', 'full', 'complete', 'topic', 'concept', 'concepts', 'difference', 'between',
  'help', 'write', 'code', 'program', 'derive', 'derivation', 'numerical', 'numericals', 'formula',
  'formulas', 'study', 'exam', 'prep', 'preparation', 'important', 'latest', 'new', 'recent',
  'no', 'number', 'num', 'part', 'tak', 'thru', 'through', 'upto', 'till',
  // Hinglish conversational stop words
  'mujhe', 'mujhko', 'mera', 'meri', 'mere', 'hume', 'humein', 'tum', 'aap', 'apna', 'apni',
  'dedo', 'dede', 'dena', 'dijiye', 'bhej', 'bhejo', 'bhejna', 'bhejde', 'bhejdo', 'dikha',
  'dikhao', 'dikhana', 'bata', 'batao', 'bataye', 'bataiye', 'chahiye', 'chaiye', 'chiye',
  'karo', 'kardo', 'krdo', 'karna', 'de', 'do', 'lo', 'kya', 'hai', 'hain', 'tha', 'thi', 'the',
  'ka', 'ki', 'ke', 'se', 'ko', 'me', 'mein', 'par', 'pe', 'aur', 'ya', 'bhi', 'toh', 'to',
  'abhi', 'aaj', 'kal', 'wo', 'woh', 'ye', 'yeh', 'wala', 'wali', 'waale', 'waali', 'wale',
  'sab', 'sabhi', 'saare', 'sare', 'poore', 'poora', 'pura', 'puri', 'samjhao', 'likho',
  'kaise', 'kyu', 'kyon', 'kaha', 'kahan', 'kaun', 'kaunsi', 'konsi', 'konsa', 'dubara',
  'phir', 'bhai', 'yaar', 'dost', 'boss', 'ika', 'mam', 'maam', 'madam', 'sir', 'prof',
  'professor', 'teacher', 'faculty',
  // Resource type generic nouns (handled via requestedRefs & category flags instead of loose keyword hits)
  'experiment', 'experiments', 'exp', 'expt', 'expr', 'practical', 'practicals', 'prac', 'lab', 'labs',
  'assignment', 'assignments', 'assign', 'asignment', 'assgn', 'homework', 'hw',
  'unit', 'units', 'module', 'modules', 'chapter', 'chapters', 'ch', 'lecture', 'lectures', 'lec',
  'tutorial', 'tutorials', 'tut', 'paper', 'papers', 'pyq', 'pyqs', 'set', 'sets',
]);

const SHORT_ALLOWED_TOKENS = new Set([
  'ai', 'ml', 'os', 'db', 'cn', 'js', 'py', 'ee', 'ds', 'dt', 'wd', 'c+', 'cs', 'ec', 'me',
]);

const TOKEN_SYNONYM_MAP: Record<string, string[]> = {
  cpp: ['c++', '25cs101', 'cplusplus', 'ds'],
  '25cs101': ['cpp', 'c++', 'ds'],
  electrical: ['bee', 'ee', '25el101'],
  bee: ['electrical', 'ee', '25el101'],
  ee: ['electrical', 'bee', '25el101'],
  '25el101': ['electrical', 'bee', 'ee'],
  physics: ['25as101', 'phy', '25ph101'],
  phy: ['physics', '25as101'],
  maths: ['math', 'mathematics', 'flas', '25as102'],
  math: ['maths', 'mathematics', 'flas', '25as102'],
  flas: ['maths', 'math', 'mathematics', '25as102'],
  electronics: ['ece', 'bec', '25ec101'],
  ece: ['electronics', 'bec', '25ec101'],
  bec: ['electronics', 'ece', '25ec101'],
  evs: ['environment', 'sustainability', '25as103'],
  mechanical: ['mech', '25me101', 'cad'],
  mech: ['mechanical', '25me101', 'cad'],
  webd: ['web', 'html', 'css', 'flexbox', '25wd'],
  web: ['webd', 'html', 'css', 'flexbox', '25wd'],
  javascript: ['js', 'web', 'webd'],
  js: ['javascript'],
  softskills: ['soft', 'communication', '25hu101'],
  dt: ['design', 'thinking', '25hu102'],
  design: ['dt', '25hu102'],
  ai: ['artificial', 'intelligence', '25ai101'],
  timetable: ['schedule', 'datesheet', 'cse2', 'cse8'],
  schedule: ['timetable', 'datesheet'],
  syllabus: ['curriculum', 'btech'],
  calendar: ['holiday', 'coe', 'academic'],
};

const KIND_REGEX_VARIANTS: Record<ResourceKind, string[]> = {
  experiment: ['experiments?', 'expts?', 'expr?', 'practicals?', 'prac', 'labs?'],
  assignment: ['assignments?', 'assign', 'asignment', 'assgn', 'homework', 'hw'],
  unit: ['units?', 'modules?', 'mod'],
  lecture: ['lectures?', 'lec'],
  tutorial: ['tutorials?', 'tut'],
  sheet: ['worksheets?', 'sheets?'],
  set: ['sets?'],
  paper: ['papers?', 'pyqs?'],
  chapter: ['chapters?', 'ch'],
};

const ROMAN_NUMERALS: Record<string, number> = {
  i: 1, ii: 2, iii: 3, iv: 4, v: 5,
  vi: 6, vii: 7, viii: 8, ix: 9, x: 10,
  xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15,
};

function parseNumToken(raw: string, allowRoman = false): number | null {
  const clean = raw.toLowerCase().trim().replace(/(st|nd|rd|th)$/i, '');
  if (/^\d{1,2}$/.test(clean)) {
    const n = parseInt(clean, 10);
    return n >= 1 && n <= 30 ? n : null;
  }
  if (clean in NUMBER_WORDS) return NUMBER_WORDS[clean];
  if (allowRoman && clean in ROMAN_NUMERALS) return ROMAN_NUMERALS[clean];
  return null;
}

const KIND_PATTERN_MAP: Array<{ kind: ResourceKind; keywordGroup: string }> = [
  { kind: 'experiment', keywordGroup: 'experiments?|expts?|expr|exp|practicals?|prac|labs?' },
  { kind: 'assignment', keywordGroup: 'assignments?|assign|asignment|assgn|homework|hw' },
  { kind: 'unit', keywordGroup: 'units?|modules?|mod' },
  { kind: 'chapter', keywordGroup: 'chapters?|ch' },
  { kind: 'lecture', keywordGroup: 'lectures?|lec' },
  { kind: 'tutorial', keywordGroup: 'tutorials?|tut' },
  { kind: 'sheet', keywordGroup: 'worksheets?|sheets?' },
  { kind: 'set', keywordGroup: 'sets?' },
  { kind: 'paper', keywordGroup: 'papers?|pyqs?' },
];

const ROMAN_TOKEN_GROUP = 'xv|xiv|xiii|xii|xi|ix|viii|vii|vi|iv|iii|ii|x|v|i';
const NUM_WORD_GROUP =
  '(?:\\d{1,2}(?:st|nd|rd|th)?|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)';
const NUM_OR_ROMAN_GROUP = `(?:${NUM_WORD_GROUP}|${ROMAN_TOKEN_GROUP})`;

const KIND_PLURAL_LABELS: Record<ResourceKind, string> = {
  experiment: 'Experiments',
  assignment: 'Assignments',
  unit: 'Units',
  lecture: 'Lectures',
  tutorial: 'Tutorials',
  sheet: 'Sheets',
  set: 'Sets',
  paper: 'Papers',
  chapter: 'Chapters',
};

function formatNumberSpanLabel(kind: ResourceKind, nums: number[]): string {
  const uniq = Array.from(new Set(nums)).sort((a, b) => a - b);
  if (uniq.length === 0) return KIND_PLURAL_LABELS[kind];
  if (uniq.length === 1) return `${formatResourceRefLabel({ kind, num: uniq[0], raw: String(uniq[0]) })}`;
  // Detect contiguous range segments (e.g. [1,2,3,4,5] -> "1–5", [2,3] -> "2, 3")
  const segments: string[] = [];
  let start = uniq[0];
  let end = uniq[0];
  for (let i = 1; i < uniq.length; i++) {
    if (uniq[i] === end + 1) {
      end = uniq[i];
    } else {
      segments.push(end - start >= 2 ? `${start}–${end}` : start === end ? `${start}` : `${start}, ${end}`);
      start = uniq[i];
      end = uniq[i];
    }
  }
  segments.push(end - start >= 2 ? `${start}–${end}` : start === end ? `${start}` : `${start}, ${end}`);
  return `${KIND_PLURAL_LABELS[kind]} ${segments.join(', ')}`;
}

export interface ResourceRefSpan {
  kind: ResourceKind;
  nums: number[];
  isCombined: boolean;
  label: string;
}

/**
 * Extracts BOTH standalone numbers ("Experiment 8", "Exp-08", "8th lab") AND
 * numeric ranges/lists ("Experiments 6 to 10", "Exp 1-5", "Assignment 2 & 3",
 * "Units 1, 2, 3", "Unit II to IV", "exp 6 se 10 tak").
 */
export function extractResourceRefSpans(text: string): ResourceRefSpan[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  const byKind = new Map<ResourceKind, { nums: Set<number>; sawCombined: boolean }>();

  const recordSpan = (kind: ResourceKind, nums: number[], isCombined: boolean) => {
    const cleanNums = nums.filter((n) => n >= 1 && n <= 30);
    if (cleanNums.length === 0) return;
    let bucket = byKind.get(kind);
    if (!bucket) {
      bucket = { nums: new Set<number>(), sawCombined: false };
      byKind.set(kind, bucket);
    }
    cleanNums.forEach((n) => bucket!.nums.add(n));
    if (isCombined || cleanNums.length > 1) bucket.sawCombined = true;
  };

  for (const { kind, keywordGroup } of KIND_PATTERN_MAP) {
    // Pattern A (with range & list continuation!):
    // e.g. "Experiments 6 to 10", "Exp 1-5", "exp 6 se 10 tak", "Assignment 2 & 3",
    //      "Units 1, 2, and 3", "Exp 6 to Exp 10", "Unit II–IV"
    const reAfter = new RegExp(
      `\\b(?:${keywordGroup})\\s*(?:no\\.?|number|num|#|:|-|_)?\\s*(${NUM_OR_ROMAN_GROUP})\\b`,
      'gi'
    );
    for (const m of lower.matchAll(reAfter)) {
      const matchStart = m.index || 0;
      const endIdx = matchStart + m[0].length;
      // Ignore course/room numbers like "exp 101" or trailing digits
      if (/\d/.test(lower[endIdx] || '')) continue;
      // Guard: lone "i" is only treated as Roman I if not followed by typical English verbs ("unit I have...")
      const rawFirst = m[1].toLowerCase();
      const firstIsSingleI = rawFirst === 'i';
      if (firstIsSingleI && /^\s+(?:have|need|want|am|was|will|can|think|got|like|did|do|know|give)\b/i.test(lower.slice(endIdx))) {
        continue;
      }
      const firstNum = parseNumToken(rawFirst, true);
      if (!firstNum) continue;

      const collected: number[] = [firstNum];
      let sawRangeOrList = false;
      let cursor = endIdx;
      let lastNum = firstNum;

      // Greedily consume chained range or list items right after the first number:
      // Range: "to", "se", "till", "thru", "through", "upto", "up to", "-", "–", "—", "..", "..."
      // List:  ",", "&", "and", "aur", "/"
      for (let step = 0; step < 12; step++) {
        const tail = lower.slice(cursor);
        const rangeMatch = tail.match(
          new RegExp(
            `^\\s*(?:\\b(?:to|se|till|thru|through|upto|up\\s+to)\\b|[-–—]|\\.{2,3})\\s*(?:(?:${keywordGroup})\\s*(?:no\\.?|#|:|-|_)?)?\\s*(${NUM_OR_ROMAN_GROUP})\\b`,
            'i'
          )
        );
        if (rangeMatch) {
          const nextEnd = cursor + rangeMatch[0].length;
          // Guard against dates like "1-5-2026" or trailing digits like "1-101" or years like "1-2026"
          if (/\d/.test(lower[nextEnd] || '')) break;
          // Guard against parenthetical duplicate counter like "1-5 (1).pdf" (not a connector)
          const rawSecond = rangeMatch[1].toLowerCase();
          if (rawSecond === 'i') break;
          const secondNum = parseNumToken(rawSecond, /^[ivx]+$/i.test(rawFirst) || /^[ivx]{2,}$/i.test(rawSecond));
          if (!secondNum) break;
          const lo = Math.min(lastNum, secondNum);
          const hi = Math.max(lastNum, secondNum);
          if (hi - lo <= 20) {
            sawRangeOrList = true;
            for (let n = lo; n <= hi; n++) collected.push(n);
            lastNum = secondNum;
            cursor = nextEnd;
            // Allow trailing "tak" (Hinglish: "6 se 10 tak")
            const takMatch = lower.slice(cursor).match(/^\s+tak\b/i);
            if (takMatch) cursor += takMatch[0].length;
            continue;
          }
          break;
        }

        const listMatch = tail.match(
          new RegExp(
            `^\\s*(?:,\\s*(?:and|aur)?|&|\\band\\b|\\baur\\b|\\/)\\s*(?:(?:${keywordGroup})\\s*(?:no\\.?|#|:|-|_)?)?\\s*(${NUM_OR_ROMAN_GROUP})\\b`,
            'i'
          )
        );
        if (listMatch) {
          const nextEnd = cursor + listMatch[0].length;
          if (/\d/.test(lower[nextEnd] || '')) break;
          const rawItem = listMatch[1].toLowerCase();
          if (rawItem === 'i') break;
          const itemNum = parseNumToken(rawItem, /^[ivx]+$/i.test(rawFirst) || /^[ivx]{2,}$/i.test(rawItem));
          if (!itemNum) break;
          sawRangeOrList = true;
          collected.push(itemNum);
          lastNum = itemNum;
          cursor = nextEnd;
          continue;
        }
        break;
      }

      recordSpan(kind, collected, sawRangeOrList);
    }

    // Pattern B: "8th experiment", "3rd assignment", "2nd unit"
    const reBefore = new RegExp(
      `\\b(${NUM_WORD_GROUP})(?:st|nd|rd|th)?\\s+(?:${keywordGroup})\\b`,
      'gi'
    );
    for (const m of lower.matchAll(reBefore)) {
      const startIdx = m.index || 0;
      if (startIdx > 0 && /\d/.test(lower[startIdx - 1] || '')) continue;
      if (kind === 'paper' && !/(?:st|nd|rd|th)$/.test(m[1])) continue;
      const n = parseNumToken(m[1], false);
      if (n) recordSpan(kind, [n], false);
    }

    // Pattern C: compact filename token like "exp8", "exp08", "exp6-10", "lab1to5", "assign3", "unit2"
    if (kind === 'experiment' || kind === 'assignment' || kind === 'unit' || kind === 'lecture' || kind === 'tutorial' || kind === 'chapter') {
      const reCompactRange = new RegExp(
        `(?:^|[^a-z0-9])(?:${keywordGroup})0?(\\d{1,2})\\s*(?:[-–—]|to|\\.\\.)\\s*(?:${keywordGroup})?0?(\\d{1,2})(?=[^a-z0-9]|$)`,
        'gi'
      );
      for (const m of lower.matchAll(reCompactRange)) {
        const a = parseNumToken(m[1], false);
        const b = parseNumToken(m[2], false);
        if (a && b && Math.abs(b - a) <= 20) {
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          const rangeNums: number[] = [];
          for (let n = lo; n <= hi; n++) rangeNums.push(n);
          recordSpan(kind, rangeNums, true);
        }
      }

      const reCompact = new RegExp(`(?:^|[^a-z0-9])(?:${keywordGroup})0?(\\d{1,2})(?=[^a-z0-9]|$)`, 'gi');
      for (const m of lower.matchAll(reCompact)) {
        const n = parseNumToken(m[1], false);
        if (n) recordSpan(kind, [n], false);
      }
    }
  }

  return Array.from(byKind.entries()).map(([kind, bucket]) => {
    const nums = Array.from(bucket.nums).sort((a, b) => a - b);
    return {
      kind,
      nums,
      isCombined: bucket.sawCombined || nums.length > 1,
      label: formatNumberSpanLabel(kind, nums),
    };
  });
}

export function extractResourceRefs(text: string): ResourceRef[] {
  const spans = extractResourceRefSpans(text);
  const refs: ResourceRef[] = [];
  const seen = new Set<string>();
  for (const span of spans) {
    for (const num of span.nums) {
      const key = `${span.kind}:${num}`;
      if (seen.has(key)) continue;
      seen.add(key);
      refs.push({ kind: span.kind, num, raw: `${span.kind} ${num}` });
    }
  }
  return refs;
}

export function formatResourceRefLabel(ref: ResourceRef): string {
  const names: Record<ResourceKind, string> = {
    experiment: 'Experiment',
    assignment: 'Assignment',
    unit: 'Unit',
    lecture: 'Lecture',
    tutorial: 'Tutorial',
    sheet: 'Sheet',
    set: 'Set',
    paper: 'Paper',
    chapter: 'Chapter',
  };
  return `${names[ref.kind]} ${ref.num}`;
}

function getItemRefMatchDetails(
  item: SearchableUploadItem,
  ref: ResourceRef
): { matched: boolean; matchedViaRange: boolean; coveringLabel?: string; matchedViaBody: boolean } {
  // Check high-signal metadata first (title, fileName, badge, keywords, description, aiSummary)
  const highFields = [
    item.title || '',
    item.fileName || '',
    item.badge || '',
    (item.keywords || []).join(' '),
    item.description || '',
  ]
    .join(' \n ')
    .toLowerCase();

  const summaryField = (item.aiSummary || '').toLowerCase();
  const metaSpans = extractResourceRefSpans(`${highFields}\n${summaryField}`);
  const matchingSpan = metaSpans.find((sp) => sp.kind === ref.kind && sp.nums.includes(ref.num));
  if (matchingSpan) {
    return {
      matched: true,
      matchedViaRange: matchingSpan.isCombined && matchingSpan.nums.length > 1,
      coveringLabel: matchingSpan.label,
      matchedViaBody: false,
    };
  }

  // Tight regex fallback for punctuation variants like "Exp.8" or "LAB_08.pdf"
  const variants = KIND_REGEX_VARIANTS[ref.kind].join('|');
  const tightRe = new RegExp(
    `(?:^|[^a-z0-9])(?:${variants})(?:[\\s._\\-#:]*(?:no\\.?)?[\\s._\\-#:]*)0?${ref.num}(?=[^0-9]|$)`,
    'i'
  );
  if (tightRe.test(highFields)) {
    return { matched: true, matchedViaRange: false, coveringLabel: formatResourceRefLabel(ref), matchedViaBody: false };
  }

  // Fallback: check extracted PDF/doc body ONLY for explicit "<kind> <num>" heading references
  // (helps untitled lab manuals like "WebD_Lab_Manual.pdf" containing "Experiment 8: ...")
  const bodyText = (item.extractedText || '').toLowerCase();
  if (bodyText && tightRe.test(bodyText)) {
    return { matched: true, matchedViaRange: true, coveringLabel: formatResourceRefLabel(ref), matchedViaBody: true };
  }

  return { matched: false, matchedViaRange: false, matchedViaBody: false };
}

/** Convenience helper summarizing the resource range covered by a file (used for honest fallback replies). */
export function describeUploadResourceCoverage(item: SearchableUploadItem, kind: ResourceKind): string | null {
  const meta = `${item.title || ''} \n ${item.fileName || ''} \n ${item.badge || ''} \n ${(item.keywords || []).join(' ')} \n ${item.description || ''}`;
  const span = extractResourceRefSpans(meta).find((sp) => sp.kind === kind);
  return span ? span.label : null;
}

function itemBelongsToKind(item: SearchableUploadItem, kind: ResourceKind): boolean {
  const meta = `${item.title || ''} ${item.fileName || ''} ${item.badge || ''} ${item.tile || ''} ${item.folder || ''} ${(item.keywords || []).join(' ')} ${item.description || ''}`.toLowerCase();
  if (kind === 'experiment') return /\b(experiments?|expts?|exp[\s._\-]*\d*|practicals?|prac[\s._\-]*\d*|lab[\s._\-]*(?:manual|sheet|file|report|\d))\b/i.test(meta);
  if (kind === 'assignment') return item.tile === 'assignments' || /\b(assignments?|assign[\s._\-]*\d*|asignment|assgn|homework|hw)\b/i.test(meta);
  if (kind === 'paper') return item.tile === 'papers' || /\b(paper|papers|pyq|pyqs|mt[\s\-]?[12]|end[\s\-]*(?:term|sem)|question\s*bank)\b/i.test(meta);
  if (kind === 'unit') return /\b(unit|module|chapter|notes)\b/i.test(meta);
  return new RegExp(`\\b(?:${KIND_REGEX_VARIANTS[kind].join('|')})\\b`, 'i').test(meta);
}

function extractSubjectTokens(qLower: string): string[] {
  const normalized = qLower
    .replace(/\bc\+\+/g, 'cpp ')
    .replace(/\bma['’`]?am\b/g, ' ')
    .replace(/\b(?:no\.?|number)\s*\d+\b/g, ' ')
    .replace(/[^a-z0-9\s+]/g, ' ');

  const compactRefRe =
    /^(?:experiments?|expts?|expr|exp|practicals?|prac|labs?|assignments?|assign|asignment|assgn|homework|hw|units?|modules?|mod|chapters?|ch|lectures?|lec|tutorials?|tut|sheets?|sets?|papers?|pyqs?)\d{1,2}(?:st|nd|rd|th)?$/i;
  const ordinalRe = /^\d{1,2}(?:st|nd|rd|th)$/i;

  const out = new Set<string>();
  for (const rawWord of normalized.split(/\s+/)) {
    const w = rawWord.trim();
    if (!w || /^\d+$/.test(w)) continue;
    if (ordinalRe.test(w)) continue;
    if (compactRefRe.test(w)) continue;
    if (STOP_WORDS.has(w)) continue;
    if (w in NUMBER_WORDS) continue;
    if (w.length >= 3 || SHORT_ALLOWED_TOKENS.has(w)) {
      out.add(w);
    }
  }
  return Array.from(out);
}

function tokenMatchesText(text: string, tok: string): boolean {
  if (!text || !tok) return false;
  const variants = [tok, ...(TOKEN_SYNONYM_MAP[tok] || [])];
  return variants.some((v) => {
    const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (v.length <= 3 || /^\d/.test(v)) {
      return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
    }
    return text.includes(v);
  });
}

export function classifyFileQueryIntent(rawQuery: string, isBoss = false): FileQueryIntent {
  const qLower = (rawQuery || '').toLowerCase().trim();
  const requestedRefs = extractResourceRefs(qLower);
  const subjectTokens = extractSubjectTokens(qLower);

  const wantsPersonalCards = isBoss && /\b(soul\s*card|personal\s*card)\b/i.test(qLower);
  const wantsPdfOrFile =
    /\b(uploaded|uploads|upload|files?|pdfs?|docx?|pptx?|download|attachment|attached|sheets?|documents?|link|url|folder|folders|notes\s*(?:pdf|file)|bhej(?:o|do|de|na)?|dedo|dede|dena|dijiye|dikha(?:o|na)?|chahiye|chaiye|chiye|send|share|give\s+me|give\s+(?:the\s+)?|provide|where\s+is|open\s+(?:the\s+)?|fetch|get\s+me)\b/i.test(
      qLower
    );
  const isRepeatRequest =
    /\b(again|dubara|phir\s*se|re-?send|link|pdf|download|open|give\s+me|send|share|bhej|dedo|dikhao|file)\b/i.test(
      qLower
    );

  const wantsSolutionDoc = /\b(sol|sols|solution|solutions|solved|answer|answers|ans)\b/i.test(qLower);
  const wantsNotesDoc = /\b(notes?|study\s*notes|summary\s*pdf|handbook)\b/i.test(qLower);
  const wantsQuestionBank = /\b(question\s*bank|q[\s\-]*bank|questions?\s*pdf|ques|unsolved)\b/i.test(qLower);

  const wantsExperimentCategory = /\b(experiments?|expts?|exp|practicals?|prac|lab\s*(?:manual|file|sheet|report|work|record)s?|all\s+labs?|labs)\b/i.test(qLower);
  const wantsAssignmentCategory = /\b(assignments?|assign|asignment|assgn|homework|hw)\b/i.test(qLower);
  const wantsPaperCategory = /\b(papers?|pyqs?|mt[\s\-]?[12]|end[\s\-]*(?:term|sem|semester)|endterm|last[\s\-]*year|previous\s*year)\b/i.test(qLower);

  const isExplicitSolveVerb =
    /\b(solve\s+(?:it|this|that|all|full|my|the|q|question|assignment|paper|experiment|exp|lab|sheet|numerical)|explain|samjhao|derive|derivation|define|definition|what\s+is|what\s+are|how\s+does|how\s+to|why\s+is|why\s+does|write\s+(?:a\s+)?(?:program|code|function|algorithm)|code\s+for|program\s+for|program\s+to|difference\s+between|compare|calculate|find\s+the\s+value|evaluate|prove|kya\s+hota|kaise\s+kaam|kaise\s+kare|kyu\s+hota|teach\s+me|smjhao|bataye|formula\s+of|numerical\s+on)\b/i.test(
      qLower
    ) || /^solve\b/i.test(qLower);

  const isGiveFileVerb =
    /\b(give\s+(?:me\s+)?|send\s+(?:me\s+)?|share\s+(?:me\s+)?|bhej(?:o|do|de|na)?|dedo|dede|dijiye|dikha(?:o|na)?|chahiye|chaiye|chiye|open|download|link\s+(?:for|of)|where\s+is|find|get\s+(?:me\s+)?|provide|mujhe\s+.*(?:file|pdf|exp|experiment|assignment|lab|unit|notes|paper)|file\s+of|pdf\s+of)\b/i.test(
      qLower
    );

  const isListAll =
    /\b(all\s+uploaded|uploaded\s+files?|all\s+files?|shared\s+files?|boss.*upload|kya\s+upload|recent\s+upload|show\s+uploads?|list\s+uploads?|saare\s+files?|sabhi\s+files?|sab\s+files?|all\s+experiments?|saare\s+experiments?|sab\s+experiments?|all\s+labs?|all\s+assignments?|saare\s+assignments?|all\s+notes|saare\s+notes|show\s+folders?|open\s+folders?|my\s+folders?)\b/i.test(
      qLower
    );

  // Bare resource reference like "experiment 8", "exp 8", "cpp assignment 3", "unit 3 notes"
  const isBareResourceRef =
    requestedRefs.length > 0 &&
    !isExplicitSolveVerb &&
    subjectTokens.length <= 3 &&
    qLower.split(/\s+/).length <= 7;

  let mode: FileQueryMode = 'general';
  if (isExplicitSolveVerb && !/\b(give\s+me\s+(?:the\s+)?(?:uploaded|file|pdf)|send\s+.*(?:pdf|file)|link\s+for)\b/i.test(qLower)) {
    mode = 'solve_or_explain';
  } else if (isListAll && requestedRefs.length === 0) {
    mode = 'list_files';
  } else if ((requestedRefs.length > 0 && (isGiveFileVerb || wantsPdfOrFile || isBareResourceRef)) || (wantsPdfOrFile && (subjectTokens.length > 0 || wantsExperimentCategory || wantsAssignmentCategory || wantsPaperCategory || wantsNotesDoc))) {
    mode = 'fetch_exact_file';
  } else if (isListAll) {
    mode = 'list_files';
  } else if (wantsNotesDoc || wantsSolutionDoc || wantsQuestionBank || wantsExperimentCategory || wantsAssignmentCategory) {
    mode = 'fetch_exact_file';
  }

  return {
    mode,
    requestedRefs,
    subjectTokens,
    allContentTokens: subjectTokens,
    wantsPdfOrFile,
    wantsSolutionDoc,
    wantsNotesDoc,
    wantsQuestionBank,
    wantsExperimentCategory,
    wantsAssignmentCategory,
    wantsPaperCategory,
    wantsPersonalCards,
    isListAll,
    isRepeatRequest,
  };
}

/** Natural numeric sort key so Experiment 1, 2, ..., 8, 9, 10 never sort as 1, 10, 2. */
export function getNaturalSortNumber(item: Pick<SearchableUploadItem, 'title' | 'fileName' | 'badge'>): number {
  const refs = extractResourceRefs(`${item.title || ''} ${item.fileName || ''} ${item.badge || ''}`);
  const exp = refs.find((r) => r.kind === 'experiment');
  if (exp) return exp.num;
  const assign = refs.find((r) => r.kind === 'assignment');
  if (assign) return assign.num;
  const unit = refs.find((r) => r.kind === 'unit');
  if (unit) return unit.num;
  const anyNum = `${item.title || ''} ${item.fileName || ''}`.match(/\b(\d{1,3})\b/);
  return anyNum ? parseInt(anyNum[1], 10) : 9999;
}

export function sortUploadsNaturally<T extends SearchableUploadItem>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const na = getNaturalSortNumber(a);
    const nb = getNaturalSortNumber(b);
    if (na !== nb) return na - nb;
    return (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0);
  });
}

function scoreSubjectMatch(item: SearchableUploadItem, intent: FileQueryIntent): { score: number; matchedTokens: number } {
  const titleL = (item.title || '').toLowerCase();
  const fileL = (item.fileName || '').toLowerCase();
  const descL = (item.description || '').toLowerCase();
  const sumL = (item.aiSummary || '').toLowerCase();
  const kwL = (item.keywords || []).join(' ').toLowerCase();
  const badgeL = `${item.badge || ''} ${item.tile || ''} ${item.folder || ''}`.toLowerCase();
  const textL = (item.extractedText || '').toLowerCase();

  let score = 0;
  let matchedTokens = 0;

  for (const tok of intent.subjectTokens) {
    let hit = false;
    if (tokenMatchesText(titleL, tok)) { score += 42; hit = true; }
    if (tokenMatchesText(fileL, tok)) { score += 32; hit = true; }
    if (tokenMatchesText(kwL, tok)) { score += 26; hit = true; }
    if (tokenMatchesText(badgeL, tok)) { score += 20; hit = true; }
    if (tokenMatchesText(descL, tok)) { score += 16; hit = true; }
    if (tokenMatchesText(sumL, tok)) { score += 14; hit = true; }
    if (tokenMatchesText(textL, tok)) { score += 8; hit = true; }
    if (hit) matchedTokens += 1;
  }

  // Boost document type alignment sharply so "solutions" beats "question bank" and "notes" beats "assignments"
  if (intent.wantsSolutionDoc && /\b(solved|solutions?)\b/i.test(`${titleL} ${fileL} ${badgeL}`)) score += 28;
  if (intent.wantsSolutionDoc && /\b(question\s*bank|unsolved)\b/i.test(`${titleL} ${fileL} ${badgeL}`)) score -= 18;
  if (intent.wantsQuestionBank && /\b(question\s*bank|questions?|unsolved)\b/i.test(`${titleL} ${fileL} ${badgeL}`)) score += 28;
  if (intent.wantsNotesDoc && /\b(notes?|study\s*notes)\b/i.test(`${titleL} ${fileL} ${badgeL}`)) score += 26;
  if (intent.wantsExperimentCategory && itemBelongsToKind(item, 'experiment')) score += 24;
  if (intent.wantsAssignmentCategory && itemBelongsToKind(item, 'assignment')) score += 22;
  if (intent.wantsPaperCategory && itemBelongsToKind(item, 'paper')) score += 22;

  return { score, matchedTokens };
}

export function isItemVisibleToUser(item: SearchableUploadItem, userSection?: string, isBoss = false, allowPersonalCards = false): boolean {
  if (!allowPersonalCards && item.tile === 'personal_cards') return false;
  if (isBoss) return true;
  if (!item.targetSection || item.targetSection === 'both' || item.targetSection === 'all') return true;
  return !userSection || item.targetSection === userSection;
}

export function matchUploadedFilesDetailed<T extends SearchableUploadItem>(
  query: string,
  items: T[],
  userSection?: string,
  isBoss = false
): FileMatchResult<T> {
  const intent = classifyFileQueryIntent(query, isBoss);
  const visible = items.filter((u) => isItemVisibleToUser(u, userSection, isBoss, intent.wantsPersonalCards));

  if (visible.length === 0) {
    return {
      exactMatches: [],
      nearMatches: [],
      otherSubjectContainingMatches: [],
      matchMetaById: {},
      missingRefs: intent.requestedRefs,
      intent,
    };
  }

  // Case 1: Query names specific numbered resource(s), e.g., "experiment 8", "html exp 8", "cpp assignment 3", "unit 2 bee"
  if (intent.requestedRefs.length > 0) {
    const matchMetaById: Record<string, FileRefMatchMeta> = {};
    const exactPool: T[] = [];

    for (const item of visible) {
      let allMatched = true;
      let anyRange = false;
      let anyBody = false;
      const labels: string[] = [];

      for (const ref of intent.requestedRefs) {
        const info = getItemRefMatchDetails(item, ref);
        if (!info.matched) {
          allMatched = false;
          break;
        }
        if (info.matchedViaRange) anyRange = true;
        if (info.matchedViaBody) anyBody = true;
        if (info.coveringLabel && !labels.includes(info.coveringLabel)) {
          labels.push(info.coveringLabel);
        }
      }

      if (allMatched) {
        exactPool.push(item);
        matchMetaById[item.id] = {
          matchedViaRange: anyRange,
          coveringLabel: labels.length > 0 ? labels.join(' • ') : undefined,
          matchedViaBody: anyBody,
        };
      }
    }

    const rankExact = (a: T, b: T, scoreA = 0, scoreB = 0, matchedA = 0, matchedB = 0) => {
      if (matchedB !== matchedA) return matchedB - matchedA;
      const ma = matchMetaById[a.id];
      const mb = matchMetaById[b.id];
      // Title/filename matches beat body-only matches
      if (Boolean(ma?.matchedViaBody) !== Boolean(mb?.matchedViaBody)) {
        return ma?.matchedViaBody ? 1 : -1;
      }
      // Standalone single-item files beat combined range bundles when both match the requested subject equally
      if (Boolean(ma?.matchedViaRange) !== Boolean(mb?.matchedViaRange)) {
        return ma?.matchedViaRange ? 1 : -1;
      }
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0);
    };

    if (exactPool.length > 0) {
      // If user also gave subject/type tokens (e.g. "html experiment 8", "cpp assignment 3", "bee unit 2 solutions"), enforce strict filtering
      if (intent.subjectTokens.length > 0 || intent.wantsSolutionDoc || intent.wantsNotesDoc || intent.wantsQuestionBank) {
        const scored = exactPool
          .map((item) => ({ item, ...scoreSubjectMatch(item, intent) }))
          .sort((a, b) => rankExact(a.item, b.item, a.score, b.score, a.matchedTokens, b.matchedTokens));

        const withSubjectHit =
          intent.subjectTokens.length > 0 ? scored.filter((x) => x.matchedTokens > 0) : scored;
        const otherSubjectPool =
          intent.subjectTokens.length > 0
            ? scored.filter((x) => x.matchedTokens === 0).map((x) => x.item)
            : [];

        if (withSubjectHit.length > 0) {
          const topScore = withSubjectHit[0].score;
          const topMatched = withSubjectHit[0].matchedTokens;
          const strict = withSubjectHit
            .filter((x) => x.score >= topScore * 0.78 && x.matchedTokens >= topMatched)
            .slice(0, 4)
            .map((x) => x.item);
          return {
            exactMatches: strict,
            nearMatches: [],
            otherSubjectContainingMatches: otherSubjectPool.slice(0, 4),
            matchMetaById,
            missingRefs: [],
            intent,
          };
        }

        // Exact number existed inside other subject file(s) (e.g., user asked "python experiment 8" while HTML/CSS 6–10 contain 8)
        return {
          exactMatches: [],
          nearMatches: otherSubjectPool.slice(0, 4),
          otherSubjectContainingMatches: otherSubjectPool.slice(0, 4),
          matchMetaById,
          missingRefs: intent.requestedRefs,
          intent,
        };
      }

      // Pure numbered request like "give me experiment 8" -> return standalone first, then combined packs covering 8
      const sortedExact = [...exactPool].sort((a, b) => rankExact(a, b));
      return {
        exactMatches: sortedExact.slice(0, 6),
        nearMatches: [],
        otherSubjectContainingMatches: [],
        matchMetaById,
        missingRefs: [],
        intent,
      };
    }

    // Requested numbered file does NOT exist anywhere (not even inside a combined range pack)!
    // Collect ONLY same-kind files (sorted nearest/naturally) strictly as transparent "nearMatches" — NEVER disguised as exact!
    const primaryKind = intent.requestedRefs[0].kind;
    const sameKindCandidates = sortUploadsNaturally(
      visible.filter((item) => {
        if (!itemBelongsToKind(item, primaryKind)) return false;
        if (intent.subjectTokens.length === 0) return true;
        return scoreSubjectMatch(item, intent).matchedTokens > 0;
      })
    );
    return {
      exactMatches: [],
      nearMatches: sameKindCandidates.slice(0, 4),
      otherSubjectContainingMatches: [],
      matchMetaById: {},
      missingRefs: intent.requestedRefs,
      intent,
    };
  }

  // Case 2: Listing all files / all experiments / all assignments / all notes
  if (intent.mode === 'list_files' && intent.subjectTokens.length === 0) {
    let pool = visible;
    if (intent.wantsExperimentCategory) pool = visible.filter((u) => itemBelongsToKind(u, 'experiment'));
    else if (intent.wantsAssignmentCategory) pool = visible.filter((u) => itemBelongsToKind(u, 'assignment'));
    else if (intent.wantsPaperCategory) pool = visible.filter((u) => itemBelongsToKind(u, 'paper'));
    else if (intent.wantsNotesDoc) pool = visible.filter((u) => /\bnotes?\b/i.test(`${u.title} ${u.badge || ''} ${u.fileName}`));
    return {
      exactMatches: sortUploadsNaturally(pool).slice(0, 12),
      nearMatches: [],
      otherSubjectContainingMatches: [],
      matchMetaById: {},
      missingRefs: [],
      intent,
    };
  }

  // Case 3: Unnumbered category request with no subject tokens ("give me assignments", "show notes", "all experiments")
  if (intent.subjectTokens.length === 0) {
    if (intent.wantsExperimentCategory) {
      return {
        exactMatches: sortUploadsNaturally(visible.filter((u) => itemBelongsToKind(u, 'experiment'))).slice(0, 8),
        nearMatches: [],
        otherSubjectContainingMatches: [],
        matchMetaById: {},
        missingRefs: [],
        intent,
      };
    }
    if (intent.wantsAssignmentCategory) {
      return {
        exactMatches: sortUploadsNaturally(visible.filter((u) => itemBelongsToKind(u, 'assignment'))).slice(0, 8),
        nearMatches: [],
        otherSubjectContainingMatches: [],
        matchMetaById: {},
        missingRefs: [],
        intent,
      };
    }
    if (intent.wantsNotesDoc) {
      return {
        exactMatches: visible.filter((u) => /\bnotes?\b/i.test(`${u.title} ${u.badge || ''} ${u.fileName}`)).slice(0, 6),
        nearMatches: [],
        otherSubjectContainingMatches: [],
        matchMetaById: {},
        missingRefs: [],
        intent,
      };
    }
    return { exactMatches: [], nearMatches: [], otherSubjectContainingMatches: [], matchMetaById: {}, missingRefs: [], intent };
  }

  // Case 4: General keyword/subject match (strict scoring so unrelated files never leak!)
  const isPureConceptQuestion =
    intent.mode === 'solve_or_explain' &&
    !intent.wantsPdfOrFile &&
    !intent.wantsExperimentCategory &&
    !intent.wantsAssignmentCategory &&
    !intent.wantsNotesDoc &&
    !intent.wantsPaperCategory &&
    intent.requestedRefs.length === 0;

  const minRequiredTokens = isPureConceptQuestion
    ? Math.max(2, Math.ceil(intent.subjectTokens.length * 0.65))
    : intent.subjectTokens.length >= 3
    ? 2
    : 1;

  const scored = visible
    .map((item) => {
      const s = scoreSubjectMatch(item, intent);
      const titleFileHay = `${item.title || ''} ${item.fileName || ''}`.toLowerCase();
      const hitsTitleOrFile = intent.subjectTokens.some((tok) => tokenMatchesText(titleFileHay, tok));
      return { item, ...s, hitsTitleOrFile };
    })
    .filter((x) => {
      if (x.matchedTokens === 0) return false;
      if (x.score < 32) return false;
      if (isPureConceptQuestion && !x.hitsTitleOrFile) return false;
      if (intent.subjectTokens.length >= 2 && x.matchedTokens < Math.min(minRequiredTokens, intent.subjectTokens.length)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { exactMatches: [], nearMatches: [], otherSubjectContainingMatches: [], matchMetaById: {}, missingRefs: [], intent };
  }

  const topScore = scored[0].score;
  const topMatched = scored[0].matchedTokens;
  const strict = scored
    .filter((x) => x.score >= Math.max(32, Math.floor(topScore * 0.72)) && x.matchedTokens >= Math.max(1, topMatched))
    .slice(0, 4)
    .map((x) => x.item);

  return {
    exactMatches: strict,
    nearMatches: [],
    otherSubjectContainingMatches: [],
    matchMetaById: {},
    missingRefs: [],
    intent,
  };
}

/** Backwards-compatible wrapper returning strictly exact matches only (never unrelated files!). */
export function matchUploadedFilesPure<T extends SearchableUploadItem>(
  query: string,
  items: T[],
  userSection?: string,
  isBoss = false
): T[] {
  return matchUploadedFilesDetailed(query, items, userSection, isBoss).exactMatches;
}
