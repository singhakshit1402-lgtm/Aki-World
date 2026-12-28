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

export interface FileMatchResult<T extends SearchableUploadItem> {
  exactMatches: T[];
  nearMatches: T[];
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
  'no', 'number', 'num', 'part',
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

function parseNumToken(raw: string): number | null {
  const clean = raw.toLowerCase().trim().replace(/(st|nd|rd|th)$/i, '');
  if (/^\d{1,2}$/.test(clean)) {
    const n = parseInt(clean, 10);
    return n >= 1 && n <= 30 ? n : null;
  }
  return NUMBER_WORDS[clean] ?? null;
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

const NUM_WORD_GROUP =
  '(?:\\d{1,2}(?:st|nd|rd|th)?|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)';

export function extractResourceRefs(text: string): ResourceRef[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  const seen = new Set<string>();
  const refs: ResourceRef[] = [];

  const pushRef = (kind: ResourceKind, num: number | null, raw: string) => {
    if (!num) return;
    const key = `${kind}:${num}`;
    if (seen.has(key)) return;
    seen.add(key);
    refs.push({ kind, num, raw: raw.trim() });
  };

  for (const { kind, keywordGroup } of KIND_PATTERN_MAP) {
    // Pattern A: "experiment 8", "exp-08", "exp no. 8", "assignment #3", "unit-2"
    const reAfter = new RegExp(
      `\\b(?:${keywordGroup})\\s*(?:no\\.?|number|num|#|:|-|_)?\\s*(${NUM_WORD_GROUP})\\b`,
      'gi'
    );
    for (const m of lower.matchAll(reAfter)) {
      // Guard against matching "mt 2" or "file 1" erroneously; here m[1] is directly after the resource keyword.
      // Avoid matching "exp 101" (course code) because NUM_WORD_GROUP checks 1-2 digits; add trailing digit guard.
      const endIdx = (m.index || 0) + m[0].length;
      if (/\d/.test(lower[endIdx] || '')) continue;
      pushRef(kind, parseNumToken(m[1]), m[0]);
    }

    // Pattern B: "8th experiment", "3rd assignment", "2nd unit"
    const reBefore = new RegExp(
      `\\b(${NUM_WORD_GROUP})(?:st|nd|rd|th)?\\s+(?:${keywordGroup})\\b`,
      'gi'
    );
    for (const m of lower.matchAll(reBefore)) {
      const startIdx = m.index || 0;
      if (startIdx > 0 && /\d/.test(lower[startIdx - 1] || '')) continue;
      // Avoid "1st year" / false hits because resource keyword must follow immediately
      if (kind === 'paper' && !/(?:st|nd|rd|th)$/.test(m[1])) continue;
      pushRef(kind, parseNumToken(m[1]), m[0]);
    }

    // Pattern C: compact filename token like "exp8", "exp08", "lab8", "assign3", "unit2"
    if (kind === 'experiment' || kind === 'assignment' || kind === 'unit' || kind === 'lecture' || kind === 'tutorial') {
      const reCompact = new RegExp(`(?:^|[^a-z0-9])(?:${keywordGroup})0?(\\d{1,2})(?=[^a-z0-9]|$)`, 'gi');
      for (const m of lower.matchAll(reCompact)) {
        pushRef(kind, parseNumToken(m[1]), m[0].trim());
      }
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

function itemHasResourceRef(item: SearchableUploadItem, ref: ResourceRef): boolean {
  // Check high-signal metadata first (never let random body text numbers like "table 8" hijack "experiment 8")
  const highFields = [
    item.title || '',
    item.fileName || '',
    item.badge || '',
    (item.keywords || []).join(' '),
    item.description || '',
  ]
    .join(' \n ')
    .toLowerCase();

  const bodyField = (item.aiSummary || '').toLowerCase();

  const directRefs = extractResourceRefs(`${highFields}\n${bodyField}`);
  if (directRefs.some((r) => r.kind === ref.kind && r.num === ref.num)) return true;

  // Allow tight regex match directly inside highFields for edge punctuation like "Exp.8" or "LAB_08.pdf"
  const variants = KIND_REGEX_VARIANTS[ref.kind].join('|');
  const tightRe = new RegExp(
    `(?:^|[^a-z0-9])(?:${variants})(?:[\\s._\\-#:]*(?:no\\.?)?[\\s._\\-#:]*)0?${ref.num}(?=[^0-9]|$)`,
    'i'
  );
  if (tightRe.test(highFields)) return true;

  return false;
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
      missingRefs: intent.requestedRefs,
      intent,
    };
  }

  // Case 1: Query names specific numbered resource(s), e.g., "experiment 8", "cpp assignment 3", "unit 2 bee"
  if (intent.requestedRefs.length > 0) {
    const exactPool = visible.filter((item) =>
      intent.requestedRefs.every((ref) => itemHasResourceRef(item, ref))
    );

    if (exactPool.length > 0) {
      // If user also gave subject/type tokens (e.g. "cpp assignment 3" or "bee unit 2 solutions"), enforce strict filtering
      if (intent.subjectTokens.length > 0 || intent.wantsSolutionDoc || intent.wantsNotesDoc || intent.wantsQuestionBank) {
        const scored = exactPool
          .map((item) => ({ item, ...scoreSubjectMatch(item, intent) }))
          .sort((a, b) => b.score - a.score);

        // When user asked a specific subject token (e.g. "cpp", "bee", "physics"), require matching at least 1 token!
        const withSubjectHit =
          intent.subjectTokens.length > 0 ? scored.filter((x) => x.matchedTokens > 0) : scored;

        if (withSubjectHit.length > 0) {
          const topScore = withSubjectHit[0].score;
          const topMatched = withSubjectHit[0].matchedTokens;
          const strict = withSubjectHit
            .filter((x) => x.score >= topScore * 0.78 && x.matchedTokens >= topMatched)
            .slice(0, 4)
            .map((x) => x.item);
          return { exactMatches: strict, nearMatches: [], missingRefs: [], intent };
        }

        // Exact number existed (e.g. Assignment 3 exists for C++), but subject didn't match (user asked "physics assignment 3")
        return {
          exactMatches: [],
          nearMatches: [],
          missingRefs: intent.requestedRefs,
          intent,
        };
      }

      // Pure numbered request like "give me experiment 8" -> return ONLY Experiment 8 files (never 7 or 18 or random!)
      return { exactMatches: exactPool.slice(0, 4), nearMatches: [], missingRefs: [], intent };
    }

    // Requested numbered file does NOT exist on portal!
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
        missingRefs: [],
        intent,
      };
    }
    if (intent.wantsAssignmentCategory) {
      return {
        exactMatches: sortUploadsNaturally(visible.filter((u) => itemBelongsToKind(u, 'assignment'))).slice(0, 8),
        nearMatches: [],
        missingRefs: [],
        intent,
      };
    }
    if (intent.wantsNotesDoc) {
      return {
        exactMatches: visible.filter((u) => /\bnotes?\b/i.test(`${u.title} ${u.badge || ''} ${u.fileName}`)).slice(0, 6),
        nearMatches: [],
        missingRefs: [],
        intent,
      };
    }
    return { exactMatches: [], nearMatches: [], missingRefs: [], intent };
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
    return { exactMatches: [], nearMatches: [], missingRefs: [], intent };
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
