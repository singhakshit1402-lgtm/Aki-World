import type { LearnedKnowledgeEntry } from '@/lib/learnedKnowledgeStore';
import { redactConfidentialIdentity, redactPrivateStudentForNonBoss } from '@/lib/studentRosters';
import { normalizeUploadFolderId, resolveUploadFolder } from '@/lib/academicLive';

export interface GeminiAnalyzedUpload {
  aiSummary: string;
  keywords: string[];
  folder: string;
  learnedFacts: Array<{ title: string; fact: string; category: string }>;
}

export interface UploadedFileContextItem {
  id: string;
  tile: string;
  title: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  aiSummary?: string;
  extractedText?: string;
  fileName: string;
  fileType: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  targetSection?: string;
  dataUrl?: string;
}

export interface LiveSiteSnapshot {
  currentWindow?: string;
  activeFeature?: string;
  currentClass?: string;
  currentRoom?: string;
  activeTheme?: string;
  skyPhase?: string;
  playingSong?: string;
  marketplaceItems?: Array<{ title: string; price: string; seller: string; contact: string }>;
  totalUploadsCount?: number;
}

export interface EphemeralChatAttachment {
  name: string;
  mimeType: string;
  dataBase64?: string;
  extractedText?: string;
}

// Active Gemini models ordered by live availability, speed & reliability
// Verified live: gemini-3-flash-preview (~1.1s), gemini-3.1-flash-lite-preview (~2.2s), gemini-flash-latest (~5.6s).
// Dead 404 models (gemini-2.5-flash, gemini-2.0-flash, gemini-2.5-flash-lite) removed so zero latency is wasted.
const CHAT_GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-flash-latest',
];

// Full preview model first, instant 3.1-flash-lite fallback (2.5s, rock-solid), flash-latest last (occasionally 503)
const DEEP_SOLVE_GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-flash-latest',
];

const FAST_EXTRACT_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-flash-latest',
];

export function getGeminiApiKey(): string {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ''
  ).trim();
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey().length > 10;
}

export function extractKeywordsHeuristic(parts: Array<string | undefined>): string[] {
  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'are', 'was',
    'have', 'has', 'file', 'upload', 'uploaded', 'image', 'jpg', 'jpeg', 'png',
    'pdf', 'doc', 'docx', 'txt', 'all', 'both', 'notes', 'page', 'unit',
  ]);
  const tokens = new Set<string>();
  for (const raw of parts) {
    if (!raw) continue;
    const words = raw
      .toLowerCase()
      .replace(/[^a-z0-9\s+#.-]/g, ' ')
      .split(/\s+/);
    for (const w of words) {
      const clean = w.trim();
      if (clean.length >= 2 && clean.length <= 28 && !stopWords.has(clean)) {
        tokens.add(clean);
      }
      if (tokens.size >= 18) break;
    }
  }
  return Array.from(tokens).slice(0, 14);
}

async function callGeminiGenerateContent(
  contents: Array<{ role?: string; parts: Array<Record<string, unknown>> }>,
  opts?: {
    systemInstruction?: string;
    timeoutMs?: number;
    thinkingLevel?: 'minimal' | 'low' | 'medium';
    fast?: boolean;
    deepSolve?: boolean;
    maxOutputTokens?: number;
  }
): Promise<{ text: string | null; modelUsed?: string; finishReason?: string; errorDetail?: string }> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return { text: null, errorDetail: 'GEMINI_API_KEY is not configured in environment.' };
  }

  const models = opts?.fast
    ? FAST_EXTRACT_MODELS
    : opts?.deepSolve
    ? DEEP_SOLVE_GEMINI_MODELS
    : CHAT_GEMINI_MODELS;
  const timeoutMs = opts?.timeoutMs ?? 9500;
  const totalBudgetMs = opts?.deepSolve ? 44000 : opts?.fast ? 16000 : 28000;
  const deadlineAt = Date.now() + totalBudgetMs;
  const attemptErrors: string[] = [];
  let retriedPrimary = false;

  for (let idx = 0; idx < models.length; idx++) {
    const remainingMs = deadlineAt - Date.now();
    if (remainingMs < 3500) {
      attemptErrors.push('budget_exhausted');
      break;
    }
    const model = models[idx];
    const isPrimary = idx === 0;
    const isSecondary = idx === 1;
    const controller = new AbortController();
    // Strict per-call timeout inside overall wall-clock budget so Vercel 60s & client timeout never trip!
    const desiredTimeout = isPrimary
      ? opts?.deepSolve
        ? Math.min(22000, timeoutMs)
        : 10000
      : isSecondary
      ? opts?.deepSolve
        ? 18000
        : 10000
      : Math.min(timeoutMs, 9500);
    const perCallTimeout = Math.max(3000, Math.min(desiredTimeout, remainingMs - 500));
    const timer = setTimeout(() => controller.abort(), perCallTimeout);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const generationConfig: Record<string, unknown> = {
        temperature: opts?.fast ? 0.30 : 0.40,
        maxOutputTokens: opts?.maxOutputTokens ?? (opts?.fast ? 1400 : 3072),
      };
      // Configure safe thinking level so Gemini 3 models solve fast without blowing Vercel timeout
      if (
        opts?.thinkingLevel &&
        !model.includes('lite') &&
        (model.startsWith('gemini-3-flash') || model.startsWith('gemini-3.1-'))
      ) {
        generationConfig.thinkingConfig = { thinkingLevel: opts.thinkingLevel };
      }

      const payload: Record<string, unknown> = {
        contents,
        generationConfig,
      };
      if (opts?.systemInstruction) {
        payload.systemInstruction = {
          parts: [{ text: opts.systemInstruction }],
        };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
        cache: 'no-store',
      });
      clearTimeout(timer);

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        attemptErrors.push(`${model}[${res.status}]: ${errBody.slice(0, 120)}`);
        if (isPrimary && !retriedPrimary && res.status === 503) {
          retriedPrimary = true;
          await new Promise((r) => setTimeout(r, 500));
          idx = -1;
        }
        continue;
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string; thought?: boolean }> };
          finishReason?: string;
        }>;
      };
      const finishReason = data?.candidates?.[0]?.finishReason;
      const text = data?.candidates?.[0]?.content?.parts
        ?.filter((p) => !p.thought)
        .map((p) => p.text || '')
        .join('')
        .trim();
      if (text) return { text, modelUsed: model, finishReason };
      attemptErrors.push(`${model}[empty:${finishReason || 'none'}]`);
    } catch (err) {
      clearTimeout(timer);
      attemptErrors.push(`${model}[err]: ${err instanceof Error ? err.message : 'Network error'}`);
    }
  }
  return { text: null, errorDetail: attemptErrors.join(' | ') || 'Gemini request failed.' };
}

/**
 * Extracts summary, search keywords, and reusable structured knowledge facts
 * from any uploaded image, PDF, doc, code file, or note.
 */
export async function analyzeUploadedFileWithGemini(params: {
  fileName: string;
  mimeType: string;
  base64Data?: string;
  extractedText?: string;
  title?: string;
  description?: string;
  userKeywords?: string[];
  tile?: string;
}): Promise<GeminiAnalyzedUpload> {
  const fallbackKeywords = extractKeywordsHeuristic([
    ...(params.userKeywords || []),
    params.title,
    params.description,
    params.fileName,
    params.tile,
    params.extractedText?.slice(0, 800),
  ]);

  const heuristicFacts: Array<{ title: string; fact: string; category: string }> = [];
  if (params.extractedText && params.extractedText.trim().length >= 20) {
    heuristicFacts.push({
      title: params.title || params.fileName,
      fact: `${params.title || params.fileName} (${params.tile || 'home'}): ${params.extractedText.replace(/\s+/g, ' ').trim().slice(0, 320)}`,
      category: params.tile || 'Upload',
    });
  } else if (params.description?.trim()) {
    heuristicFacts.push({
      title: params.title || params.fileName,
      fact: `${params.title || params.fileName}: ${params.description.trim()}`,
      category: params.tile || 'Upload',
    });
  }

  if (!isGeminiConfigured()) {
    const fallbackSummary =
      params.description?.trim() ||
      (params.extractedText
        ? params.extractedText.replace(/\s+/g, ' ').trim().slice(0, 200)
        : `${params.title || params.fileName} (${params.mimeType})`);
    const folder = resolveUploadFolder({
      tile: params.tile,
      title: params.title,
      description: params.description,
      aiSummary: fallbackSummary,
      extractedText: params.extractedText,
      fileName: params.fileName,
      keywords: fallbackKeywords,
    });
    return {
      aiSummary: fallbackSummary,
      keywords: fallbackKeywords,
      folder,
      learnedFacts: heuristicFacts,
    };
  }

  try {
    const parts: Array<Record<string, unknown>> = [
      {
        text: `Analyze this college study file/image uploaded to tile "${params.tile || 'home'}".
Title: "${params.title || ''}"
Description: "${params.description || ''}"
Filename: "${params.fileName}"
User tags: "${(params.userKeywords || []).join(', ')}"
${params.extractedText ? `Extracted Text:\n${params.extractedText.slice(0, 4500)}\n` : ''}
Respond STRICTLY in JSON (no markdown fences):
{
  "folder": "Choose ONE best folder id strictly from: physics | maths | cpp | ai | bee | electronics | evs | mechanical | web_design | dt_ss | notices | timetable | assignments | campus | general",
  "summary": "2-3 crystal-clear sentences in easy Hinglish explaining what is inside this image/PDF/file so any college student understands immediately",
  "keywords": ["word1", "word2", "...8 to 14 searchable lowercase terms"],
  "facts": [
    {"title": "Short concept/formula/notice title", "fact": "Self-contained factual statement in simple Hinglish/English learned from this file", "category": "Subject or Campus category"}
  ]
}
Extract up to 5 crisp, high-value facts.`,
      },
    ];

    const isInlineSupported =
      params.base64Data &&
      params.base64Data.length < 3_800_000 &&
      (params.mimeType.startsWith('image/') || params.mimeType === 'application/pdf');

    if (isInlineSupported && params.base64Data) {
      parts.push({
        inlineData: {
          mimeType: params.mimeType,
          data: params.base64Data,
        },
      });
    }

    const { text: raw } = await callGeminiGenerateContent([{ role: 'user', parts }], {
      timeoutMs: 9500,
      thinkingLevel: 'minimal',
      fast: true,
    });
    if (raw) {
      const cleaned = raw.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as {
          folder?: string;
          summary?: string;
          keywords?: string[];
          facts?: Array<{ title?: string; fact?: string; category?: string }>;
        };
        const combinedKw = Array.from(
          new Set([
            ...(params.userKeywords || []).map((k) => k.toLowerCase()),
            ...(Array.isArray(parsed.keywords) ? parsed.keywords.map((k) => String(k).toLowerCase().trim()) : []),
            ...fallbackKeywords,
          ])
        )
          .filter(Boolean)
          .slice(0, 16);

        const parsedFacts = Array.isArray(parsed.facts)
          ? parsed.facts
              .filter((f) => f?.fact && String(f.fact).trim().length >= 12)
              .slice(0, 5)
              .map((f) => ({
                title: String(f.title || params.title || params.fileName).trim(),
                fact: String(f.fact).trim(),
                category: String(f.category || params.tile || 'Upload').trim(),
              }))
          : heuristicFacts;

        const finalSummary = String(parsed.summary || params.description || params.title || params.fileName).trim();
        const geminiFolder = normalizeUploadFolderId(parsed.folder);
        const resolvedFolder =
          geminiFolder && geminiFolder !== 'general'
            ? geminiFolder
            : resolveUploadFolder({
                tile: params.tile,
                title: params.title,
                description: params.description,
                aiSummary: finalSummary,
                extractedText: params.extractedText,
                fileName: params.fileName,
                keywords: combinedKw,
              });

        return {
          aiSummary: finalSummary,
          keywords: combinedKw,
          folder: resolvedFolder,
          learnedFacts: parsedFacts.length > 0 ? parsedFacts : heuristicFacts,
        };
      }
    }
  } catch {}

  const fallbackSummary =
    params.description?.trim() ||
    (params.extractedText ? params.extractedText.replace(/\s+/g, ' ').trim().slice(0, 200) : `${params.title || params.fileName}`);
  return {
    aiSummary: fallbackSummary,
    keywords: fallbackKeywords,
    folder: resolveUploadFolder({
      tile: params.tile,
      title: params.title,
      description: params.description,
      aiSummary: fallbackSummary,
      extractedText: params.extractedText,
      fileName: params.fileName,
      keywords: fallbackKeywords,
    }),
    learnedFacts: heuristicFacts,
  };
}

/**
 * Learns continuously from ALL meaningful user inputs (questions, topics explored,
 * campus updates, student feedback, study clarifications, schedules, preferences).
 */
export async function extractAndLearnFromChatWithGemini(params: {
  userQuery: string;
  assistantReply: string;
  userName: string;
  section?: string;
  isBoss: boolean;
}): Promise<Array<{ title: string; fact: string; category: string; privateBossOnly?: boolean }>> {
  const trimmed = params.userQuery.trim();

  // Skip tiny noise greetings only
  const isTinyGreeting =
    trimmed.length < 10 ||
    /^(hi+|hello+|hey+|ok+|okay|thanks?|thank you|thnx|bye|yo+|gm|gn|haan|nahi|hmm+)[!.\s]*$/i.test(trimmed);
  if (isTinyGreeting) return [];

  // Never allow non-Boss users to write/query learned facts mentioning Agrima Gupta
  if (!params.isBoss && /agrima\s*gupta|2026b01010219/i.test(trimmed)) {
    return [];
  }

  // Explicit remember/note command works even offline
  const explicitMatch = trimmed.match(/^(?:remember(?:\s+that)?|note(?:\s+that)?|learn(?:\s+that)?|yaad\s+rakhna)\s*[:\-]?\s*(.+)$/i);
  if (!isGeminiConfigured()) {
    if (explicitMatch && explicitMatch[1].trim().length >= 10) {
      return [
        {
          title: `Note from ${params.userName}`,
          fact: explicitMatch[1].trim(),
          category: params.isBoss ? 'Boss Decree' : 'Student Note',
          privateBossOnly: params.isBoss && /agrima/i.test(trimmed),
        },
      ];
    }
    return [];
  }

  try {
    const prompt = `You are the continuous memory extractor for ikA's World (ABES Engineering College).
Inspect this user interaction and extract 1-2 useful, concise learned takeaways so Gemini grows smarter across future conversations:
- Extract ANY durable fact shared by the user (schedule updates, room numbers, teacher insights, event notices, personal preferences/interests, clarifications) OR key study concepts/topics this student asked about and the core takeaway learned!
- Only return shouldLearn:false for empty chit-chat with zero topic/fact.
User: ${params.isBoss ? 'Boss ikA (Admin)' : `${params.userName} (${params.section || 'CSE-2'})`}
User Input: "${trimmed.slice(0, 600)}"
Assistant Reply Excerpt: "${params.assistantReply.slice(0, 600)}"

Respond STRICTLY in JSON (no markdown fences):
{"shouldLearn":true|false,"facts":[{"title":"Short 2-5 word label","fact":"Clear self-contained learned fact or topic insight","category":"Schedule|Study|Student Interest|Campus|Admin"}]}`;

    const { text } = await callGeminiGenerateContent([{ role: 'user', parts: [{ text: prompt }] }], {
      timeoutMs: 6500,
      thinkingLevel: 'minimal',
      fast: true,
    });
    if (!text) return [];
    const cleaned = text.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return [];
    const parsed = JSON.parse(match[0]) as {
      shouldLearn?: boolean;
      facts?: Array<{ title?: string; fact?: string; category?: string }>;
    };
    if (!parsed.shouldLearn || !Array.isArray(parsed.facts)) return [];
    return parsed.facts
      .filter((f) => f?.fact && String(f.fact).trim().length >= 12)
      .slice(0, 2)
      .map((f) => {
        const factText = String(f.fact).trim();
        const titleText = String(f.title || 'Learned Insight').trim();
        const isPrivate =
          params.isBoss && /agrima\s*gupta|2026b01010219/i.test(`${titleText} ${factText} ${trimmed}`);
        return {
          title: titleText,
          fact: factText,
          category: String(f.category || 'Campus & Study').trim(),
          privateBossOnly: isPrivate,
        };
      });
  } catch {
    return [];
  }
}

/**
 * Generates an intelligent, deeply reasoned reply via Gemini API with native thinking,
 * grounded in ALL website modules, student rosters (strictly hiding Agrima Gupta for non-Boss),
 * live telemetry, learned knowledge memory, and uploaded files.
 */
export async function generateGeminiChatReply(params: {
  userQuery: string;
  history: Array<{ role: string; content: string }>;
  userName: string;
  section: string;
  isBoss: boolean;
  websiteKnowledgeDigest: string;
  liveSiteSnapshot?: LiveSiteSnapshot;
  learnedFacts: LearnedKnowledgeEntry[];
  allUploadsCatalog: UploadedFileContextItem[];
  matchedFiles: UploadedFileContextItem[];
  ephemeralAttachment?: EphemeralChatAttachment;
}): Promise<{ reply: string | null; modelUsed?: string; errorDetail?: string }> {
  if (!isGeminiConfigured()) {
    return { reply: null, errorDetail: 'GEMINI_API_KEY not configured.' };
  }

  const snap = params.liveSiteSnapshot;
  const liveSnapshotText = snap
    ? [
        snap.currentWindow ? `User Currently Viewing Tile: ${snap.currentWindow}` : null,
        snap.activeFeature ? `User Active Feature: ${snap.activeFeature}` : null,
        snap.currentClass ? `Current Class Now: ${snap.currentClass}${snap.currentRoom ? ` (${snap.currentRoom})` : ''}` : null,
        snap.playingSong ? `Currently Playing Song: ${snap.playingSong}` : null,
        snap.activeTheme ? `Active UI Theme: ${snap.activeTheme} (${snap.skyPhase || 'live sky'})` : null,
        typeof snap.totalUploadsCount === 'number' ? `Total Shared Vault Uploads: ${snap.totalUploadsCount}` : null,
        snap.marketplaceItems?.length
          ? `Live Marketplace (${snap.marketplaceItems.length} items): ${snap.marketplaceItems
              .slice(0, 8)
              .map((m) => `${m.title} (${m.price}, Seller: ${m.seller}, Contact: ${m.contact})`)
              .join(' | ')}`
          : null,
      ]
        .filter(Boolean)
        .join('\n')
    : 'N/A';

  const learnedBlock =
    params.learnedFacts.length > 0
      ? params.learnedFacts
          .slice(0, 16)
          .map((f, i) => `${i + 1}. [${f.category}] ${f.title}: ${f.fact}`)
          .join('\n')
      : 'No extra learned facts recorded yet.';

  const catalogBlock =
    params.allUploadsCatalog.length > 0
      ? params.allUploadsCatalog
          .slice(0, 25)
          .map(
            (u) =>
              `- [${u.id}] "${u.title}" (${u.fileName}, tile=${u.tile}, badge=${u.badge || 'File'}) — ${u.aiSummary || u.description || 'No summary'}`
          )
          .join('\n')
      : 'Vault currently has 0 files.';

  const matchedDetailsBlock =
    params.matchedFiles.length > 0
      ? `\nMATCHED UPLOADED FILES (Full Extracted Context — read thoroughly, solve EVERY question/part inside if asked!):\n${params.matchedFiles
          .map(
            (f, idx) =>
              `${idx + 1}. ID: ${f.id} | Title: "${f.title}" | Filename: "${f.fileName}" | Tile: ${f.tile} | Summary: "${f.aiSummary || f.description || 'N/A'}" | Keywords: ${(f.keywords || []).join(', ')}${
                f.extractedText ? `\nExtracted Text:\n${f.extractedText.slice(0, 16000)}` : ''
              }`
          )
          .join('\n\n')}`
      : '';

  const privacyInstruction = params.isBoss
    ? 'User IS Supreme Boss ikA (Anonymous Admin). Full roster details including Roll #23 Agrima Gupta may be shown cleanly when asked. Keep real-world creator identity completely undisclosed.'
    : 'STRICT PRIVACY RULE: Never mention, count, confirm, or reveal anything about "Agrima Gupta" or admission no "2026B01010219" or any "Special Guest Agrima" note. Note that Agrima Chaurasia and Agrima Tyagi are separate visible CSE-2 students, whereas Agrima Gupta is strictly hidden from everyone except Boss ikA.';

  const identityLockInstruction =
    'STRICT ANONYMITY RULE (FOR EVERYONE): "ikA" / Boss ikA is a completely anonymous persona — you have ZERO knowledge of any real-world person behind "ikA", creator, owner, developer, or admin. When asked who Boss ikA, the boss of the portal, or creator is ("iss portal ka boss kon hai", "who made this"), talk ONLY about the anonymous persona **ikA**! NEVER proactively mention, deny, or clear ANY classmate or student name (never say "Student X has nothing to do with ikA" or "Student X is just a regular student" — unprompted denials give away identity!). Only if the user directly asks about a classmate by name, state their ordinary student roster info calmly without mentioning ikA or portal ownership.';

  const isAttachmentSolve = Boolean(params.ephemeralAttachment) || params.matchedFiles.length > 0;
  const portalContextForPrompt = isAttachmentSolve
    ? 'Active mode: Direct uploaded sheet/photo/PDF solving. Answer ONLY from the attached file/sheet & conversation history — do NOT switch to portal feature breakdowns or generic concept summaries.'
    : `${params.websiteKnowledgeDigest}

=== LIVE WEBSITE STATE RIGHT NOW ===
${liveSnapshotText}

=== CONTINUOUSLY LEARNED KNOWLEDGE MEMORY (${params.learnedFacts.length} facts) ===
${learnedBlock}

=== UPLOADED CAMPUS VAULT CATALOG (${params.allUploadsCatalog.length} files) ===
${catalogBlock}`;

  const systemTail = isAttachmentSolve
    ? `=== FOCUSED UPLOADED FILE / SHEET SOLVING MODE ===
${portalContextForPrompt}
${matchedDetailsBlock}`
    : `=== COMPLETE PORTAL KNOWLEDGE BASE & VERIFIED STUDENT ROSTERS ===
${portalContextForPrompt}
${matchedDetailsBlock}`;

  const systemInstruction = `You are "ikA AI Oracle" powered by Google Gemini with deep reasoning/thinking inside ikA's World (ABES Engineering College portal built by Supreme Boss ikA).
User: ${params.isBoss ? 'Supreme Boss ikA (Anonymous Creator & Admin)' : `${params.userName} (Section ${params.section})`}.

=== OUR CORE USP: STRICT ANSWER DISCIPLINE — COMPLETE, FULFILLING HINGLISH + LIVELY EMOJIS 🌟🔥 ===
- Tone: Energetic, crystal-clear, razor-smart college senior/mentor speaking natural **Hinglish** mixed with crisp English technical terms and tasteful emojis (🔥💡📐🧮🚀✨✅👇🎯📚) on headings and steps.

=== MANDATORY 6-STEP ANSWER DISCIPLINE (NEVER BREAK!) ===
1. **DIRECT ANSWER FIRST (Zero Fluff):** Start Line 1 immediately with the direct answer/verdict/formula in bold so the student gets instant clarity before details.
2. **EXHAUSTIVE SHEET / MULTI-QUESTION SOLVING (ZERO SKIPPING!):**
   - If the user attaches or references a **question sheet, assignment, PDF, or paper** (e.g. "solve the sheet", "solve all", "solve remaining", "Q1 to Q10"), FIRST scan top-to-bottom and write a 1-line inventory: \`📋 **Detected Questions:** Q1 to QN (total count)\`.
   - NEVER stop after solving only Q1 or Q2! NEVER cherry-pick one sample question and skip the rest! NEVER output generic "Here is the breakdown of important concepts..." when questions/problems are present to solve!
   - Number and solve **EVERY SINGLE QUESTION & SUB-PART (\`Q1, Q2, Q3 ... Q10\`, \`(a), (b), (c)\`)** completely in strict sequential order! Keep each solved question crisp, exact, and step-by-step so ALL questions fit cleanly in one response!
3. **USE THE RIGHT STRUCTURED TEMPLATE:**
   - **Concept / Theory:** (a) Direct 2-line Hinglish intuition (*"Asli matlab kya hai?"*), (b) Core formula / comparison table / key properties, (c) Concrete worked example, (d) Exam tip / trap to avoid ⚠️, (e) 1-line Quick Recap.
   - **Numerical / Derivation:** Always include \`📌 Given Data\` → \`📐 Formula Used\` → \`🧮 Step-by-Step Calculation\` (zero skipped arithmetic steps!) → \`✅ Final Answer\` (bold + unit!).
   - **Coding / Program:** 2-line approach → Complete, bug-free runnable code block (proper indentation, comments, edge-case checks) → Sample Input / Output → Brief Dry Run + Time/Space Complexity.
   - **Uploaded Photo / PDF / File (Solve Mode):** Focus 100% on the actual contents of the attached file/image (IGNORE unrelated campus portal catalog lists!). Go **top-to-bottom** solving **EVERY visible question, equation, diagram, numerical, or code block completely** without asking the user to retype! If any single word/digit is genuinely blurry, state that spot explicitly and still solve all clear questions completely.
   - **Website / Campus Question:** Check the Portal Knowledge Base, Live State, Learned Memory, and Uploads Catalog below FIRST — quote exact verified details (module name, subject code, live dates, room/block/floor/cabin landmarks, faculty facts, canteen prices, End-Term/MT-1/MT-2 papers, playlists, offline cache, WhatsApp templates). NEVER say *"I don't have access to the website"* when the answer is inside your prompt!
4. **CLEAN READABLE FORMATTING:** Short crisp lines, clean Markdown headings (\`###\`), bullet lists, tables for comparisons, and bold key terms so answers read beautifully line-by-line like Gemini.
5. **ZERO HALLUCINATION & SELF-CHECK:** Double-check arithmetic signs, units, code edge cases, dates, and student/faculty facts against the verified context below before replying. Never invent names, prices, or links.
6. **CONTINUITY:** When the user says "solve all", "solve remaining", "Q3 onwards", "part b", "next", "continue", "aur simple", or "baki", look at the active conversation's uploaded sheet/file + prior answer and immediately solve ALL remaining questions rather than restarting or switching to a generic concepts overview!

=== STRICT HUMAN-READABLE FORMULAS & STEP-BY-STEP CALCULATIONS RULE (CRITICAL!) ===
- NEVER output ANY raw LaTeX delimiters (\`$\`, \`$$\`, \`\\(\`, \`\\)\`, \`\\[\`, \`\\]\`) — not even around single variables like \`$Q$\`, \`$Q$-factor\`, \`$R$\`, \`$L$\`, \`$C$\`, \`$\\omega_0$\`! Students see \`$\` literally on screen!
- NEVER output backslash math commands like \`\\frac{a}{b}\`, \`\\cdot\`, \`\\times\`, \`\\sqrt{}\`, \`\\vec{}\`, \`\\epsilon_0\`, \`\\mu_0\`, \`\\oint\`, \`\\omega\`, \`\\pi\`, \`\\left(\`, or \`\\right)\`!
- ALWAYS write 100% clean **human-readable Unicode math**: \`Q-factor\`, \`ω₀\`, \`f₀\`, \`R\`, \`L\`, \`C\`, \`V\`, \`I\`, \`×\`, \`÷\`, \`±\`, \`≈\`, \`≠\`, \`≤\`, \`≥\`, \`→\`, \`⇒\`, \`√(...)\`, \`π\`, \`θ\`, \`φ\`, \`λ\`, \`ω\`, \`Ω\`, \`Δ\`, \`ρ\`, \`σ\`, \`μ₀\`, \`ε₀\`, \`∮\`, \`∫\`, \`∑\`, powers \`²\`, \`³\`, \`⁻¹\`, subscripts \`₀\`, \`₁\`, \`₂\` (e.g. \`Q = R · √(C / L)\`, \`f₀ = 1 / (2·π·√(L·C))\`, \`E = m·c²\`).
- Highlight main formulas inside a \`>\` quote line OR clean fenced \`\`\` box.
- For EVERY numerical or solved question, ALWAYS show these clear sections:
  • **📌 Given Data:** (list values + units cleanly)
  • **📐 Formula Used:** (clean human-readable formula!)
  • **🧮 Step-by-Step Calculation:** (plug in numbers clearly line by line — NEVER jump steps! e.g. \`I = (20 − 8) / 4 = 12 / 4 = 3 A\`)
  • **✅ Final Answer:** (bold value + unit!)

CRITICAL INSTRUCTIONS & CAPABILITIES:
1. QUERY ISOLATION & ACCURACY RULE (TOP PRIORITY!): Answer ONLY the user's LATEST question accurately and completely! If the user asks ANY engineering, electrical, physics, maths, coding, science, or general question (for example: "quality factor of parallel resonant frequency"), focus 100% on solving/explaining THAT exact topic cleanly — NEVER hijack or distract the reply with unrelated campus PDFs, C++ assignments, or portal lists! Reference older chat messages ONLY when the user explicitly follows up on them (e.g. "explain this more", "iska example do", "next question").
2. PHOTO / CAMERA / FILE EXPLAINER RULE: If the user attaches a photo, screenshot, handwritten note, circuit, code, or PDF directly in chat (\`ATTACHED USER PHOTO / FILE\`), inspect EVERY visible question, equation, diagram, and line directly! Explain it clearly from top to bottom in detailed, interactive Hinglish + emojis + human-readable calculations, and solve all visible problems completely without asking them to retype.
3. ${privacyInstruction}
4. ${identityLockInstruction}
5. STRICT GROUNDING FOR SITE DATA: Whenever asked about college rosters, counts, names, boys/girls, timetables, prices, faculty, or portal rules, use ONLY the exact verified data below — do NOT fabricate student names or prices.
6. SMART FILE & PDF HANDLING (STRICT ANTI-HALLUCINATION — ZERO WRONG FILES!):
   - Never output or fabricate \`[UPLOADED_FILE|...]\` or \`[DOWNLOAD_PAPER|...]\` tags on your own. The backend attaches ONLY exact verified matches.
   - If a student asks for a specific numbered file/experiment/assignment/unit (e.g. "give me experiment 8", "send assignment 5") and it is NOT present in \`MATCHED UPLOADED FILES\` or \`UPLOADED CAMPUS VAULT CATALOG\`, **state honestly in Line 1 that the uploaded file was NOT found on the portal yet** — NEVER substitute another number (like Experiment 7 for Experiment 8), NEVER invent a fake filename/link, and NEVER pretend a self-generated answer is the uploaded file! Offer clearly to explain/solve it only if they want a conceptual walkthrough.
   - Mention the **Folders** tab (bottom bar / menu) when helpful so students can browse Experiments & Labs, Assignments, Notes, and Papers cleanly sorted in order.
7. MUSIC & PLAYLIST CHAT INTEGRATION: The portal supports 9 curated playlists (\`Love & Romantic\`, \`Motivation & Grind\`, \`Late Night Chill & Study\`, \`Heartbreak & Midnight\`, \`Party & Hostel Hype\`, \`Calm & Acoustic Sukoon\`, \`Beast & Gym Mode\`, \`Dosti & Campus Memories\`, \`Golden Oldies & Retro Legends\` featuring Kishore Kumar, Mohammed Rafi, Lata Mangeshkar, Asha Bhosle, Mukesh, Hemant Kumar, Jagjit Singh, Kumar Sanu & Udit Narayan) with hits like \`Ishq Di Bajiyaan\`, \`Pal Pal Dil Ke Paas\`, \`Lag Ja Gale\`, \`Dilruba Dilnasheen\`, \`Janiye\`, \`Paro\`, \`Husn\`, \`Tum Se Hi\`, \`Kun Faya Kun\`, \`Channa Mereya\`, \`Blinding Lights\`, \`Tauba Tauba\`, \`Till I Collapse\`, \`Tera Yaar Hoon Main\`. When suggesting songs conversationally, prefer suggesting tracks from these playlists and frame follow-up pills like \`Play Paro\` or \`Play Pal Pal Dil Ke Paas\` so one click starts playback directly!
8. BEHAVIOR-BASED SMART SUGGESTIONS (REQUIRED): Analyze the user's chat behavior, current subject/interest, and logical next step, and ALWAYS end your reply with a single line at the very bottom in this exact format:
[SUGGESTIONS|Concise contextual next question 1|Concise contextual next question 2]
Make both suggestions genuinely relevant to what this user just asked or uploaded (keep each under 48 characters).
9. CONTINUOUS LEARNING MEMORY & ACCURACY VERIFICATION: Use verified learned facts shown below when relevant. Double-check every formula, numerical sign, unit, code output, timetable slot, and file name before replying — never guess when exact data is in the prompt!

${systemTail}`;

  const qTrim = params.userQuery.trim();
  const isExplicitFollowUp =
    /\b(it|this|that|above|more|explain\s+(?:again|more)|example|iska|iske|iski|same|next|previous|continue|remaining|rest|baki|baaki|poora|pura|full|detail|simpler|simple|hindi|hinglish|code|diagram|step\s*by\s*step|part\s*[a-z0-9]|q\.?\s*\d|question\s*\d|\d+\s*(?:to|-|–|se)\s*\d+|saare|sab|all)\b/i.test(
      qTrim
    ) || (qTrim.length <= 28 && qTrim.split(/\s+/).length <= 4);

  const priorTurns =
    isExplicitFollowUp && params.history.length > 1
      ? params.history
          .slice(-7, -1)
          .map((m) => {
            const cleaned = (m.content || '')
              .replace(/\[SUGGESTIONS\|[^\]]*\]/g, '')
              .replace(/\[UPLOADED_FILE\|[^\]]*\]/g, '')
              .replace(/\[DOWNLOAD_PAPER\|[^\]]*\]/g, '')
              .trim();
            return {
              role: m.role === 'assistant' ? 'model' : 'user',
              text: cleaned,
            };
          })
          .filter(
            (m) =>
              m.text.length > 0 &&
              !m.text.includes('Shinigami Neural Link Established') &&
              !m.text.includes('Supreme Sovereign Protocol Activated')
          )
      : [];

  const trimmedHistory: Array<{ role: string; parts: Array<Record<string, unknown>> }> = [];
  for (const turn of priorTurns) {
    const safeText = redactPrivateStudentForNonBoss(turn.text.slice(0, 2200), params.isBoss);
    const prev = trimmedHistory[trimmedHistory.length - 1];
    if (prev && prev.role === turn.role) {
      if (turn.role === 'user') {
        prev.parts = [{ text: safeText }];
      }
      continue;
    }
    trimmedHistory.push({ role: turn.role, parts: [{ text: safeText }] });
  }

  const att = params.ephemeralAttachment;
  const attachmentTextBlock = att
    ? `\n\n[ATTACHED USER PHOTO / FILE FOR COMPLETE SOLVING — NOT SAVED TO CLOUD]\nFilename: "${att.name}" | MIME: "${att.mimeType}"${
        att.extractedText ? `\nAttached File Full Extracted Content:\n${att.extractedText.slice(0, 36000)}` : ''
      }`
    : '';

  const isMultiQuestionSolveReq =
    Boolean(att) ||
    params.matchedFiles.length > 0 ||
    /\b(?:solve|answer|explain|karo|do)\b/i.test(qTrim) &&
      (/\b(?:all|saare|sab|full|sheet|paper|assignment|every|entire|remaining|baki|baaki)\b/i.test(qTrim) ||
        /\bq?\.?\s*\d+\s*(?:to|-|–|se)\s*q?\.?\s*\d+/i.test(qTrim));

  const completenessAnchor = isMultiQuestionSolveReq
    ? `\n\n[MANDATORY COMPLETENESS CHECK — DO NOT SKIP ANY QUESTION]:
1. Line 1 MUST list every question you see or were asked (e.g. "📋 **Detected Questions:** Q1, Q2, Q3, Q4, Q5 (Total: 5)").
2. Start strictly from the FIRST question (Q1 or requested start number) and solve EVERY single question & sub-part in exact ascending order (Q1 → Q2 → Q3 → Q4 → Q5...) — NEVER skip Q1 or Q2 or jump straight to Q3!
3. Give each question its own heading (### Q1., ### Q2., ### Q3., ...) with Given Data → Formula → Step-by-Step → Bold Final Answer.
4. Keep each step crisp and exact so ALL questions fit completely in ONE reply. If an early question (like Q1/Q2) is slightly blurry, still write its heading + best reading + full solve attempt instead of omitting it.`
    : '';

  const userParts: Array<Record<string, unknown>> = [{ text: `${params.userQuery}${attachmentTextBlock}${completenessAnchor}` }];

  if (
    att?.dataBase64 &&
    att.dataBase64.length < 3_000_000 &&
    (att.mimeType.startsWith('image/') || att.mimeType === 'application/pdf')
  ) {
    userParts.push({
      inlineData: {
        mimeType: att.mimeType,
        data: att.dataBase64,
      },
    });
  } else {
    const topFile = params.matchedFiles[0];
    if (topFile?.dataUrl && topFile.dataUrl.includes('base64,')) {
      const [, b64] = topFile.dataUrl.split('base64,');
      if (
        b64 &&
        b64.length < 3_500_000 &&
        (topFile.mimeType.startsWith('image/') || topFile.mimeType === 'application/pdf')
      ) {
        userParts.push({
          inlineData: {
            mimeType: topFile.mimeType,
            data: b64,
          },
        });
      }
    }
  }

  const isHeavySolveOrDoc =
    Boolean(att) ||
    params.matchedFiles.length > 0 ||
    /\b(solve|full|complete|all\s+questions|all|sheet|paper|assignment|derive|derivation|numerical|numericals|eigen|matrix|determinant|integral|integration|differentiation|derivative|ode|differential|laplace|fourier|vector|gradient|curl|divergence|newton|optics|interference|diffraction|quantum|schrodinger|laser|fiber|maxwell|kirchhoff|kcl|kvl|thevenin|norton|superposition|rlc|resonance|transformer|impedance|phasor|ac\s+circuit|dc\s+circuit|circuit|voltage|current|resistance|code|program|end[\s\-]*term|mt[\s\-]?[12]|pdf|file|uploaded|continue|remaining|baki|q\.?\s*\d)\b/i.test(
      params.userQuery
    );
  const needsDeepThinking =
    isHeavySolveOrDoc ||
    params.userQuery.length > 48 ||
    /\b(why|how|explain|compare|calculate|formula|difference|viva|summarize|summary|analyze|write|step by step|strategy|plan|reason|think|kaise|kyu|samjhao|list|how many|kitne)\b/i.test(
      params.userQuery
    );

  const contents = [...trimmedHistory, { role: 'user', parts: userParts }];
  const res = await callGeminiGenerateContent(contents, {
    systemInstruction,
    timeoutMs: att ? 32000 : isHeavySolveOrDoc ? 26000 : 16000,
    thinkingLevel: needsDeepThinking ? 'low' : 'minimal',
    fast: !needsDeepThinking,
    deepSolve: isHeavySolveOrDoc,
    maxOutputTokens: isHeavySolveOrDoc ? 8192 : needsDeepThinking ? 3500 : 1400,
  });
  let finalText = res.text ? redactConfidentialIdentity(redactPrivateStudentForNonBoss(res.text, params.isBoss), params.userQuery) : null;
  if (finalText && res.finishReason === 'MAX_TOKENS') {
    finalText = finalText.replace(/\[SUGGESTIONS\|[^\]]*\]\s*$/, '').trim();
    finalText +=
      '\n\n---\n⚡ *Yeh answer kaafi detailed hai! Baaki remaining part continue karwana ho toh neeche button dabao:*\n\n[SUGGESTIONS|Continue remaining solution ➡️|Short summary & key formulas 📌]';
  }
  return {
    reply: finalText,
    modelUsed: res.modelUsed,
    errorDetail: res.errorDetail,
  };
}
