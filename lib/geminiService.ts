import type { LearnedKnowledgeEntry } from '@/lib/learnedKnowledgeStore';

export interface GeminiAnalyzedUpload {
  aiSummary: string;
  keywords: string[];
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
  currentClass?: string;
  currentRoom?: string;
  activeTheme?: string;
  skyPhase?: string;
  playingSong?: string;
  marketplaceItems?: Array<{ title: string; price: string; seller: string; contact: string }>;
  totalUploadsCount?: number;
}

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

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
  systemInstruction?: string,
  timeoutMs = 14000
): Promise<{ text: string | null; modelUsed?: string; errorDetail?: string }> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return { text: null, errorDetail: 'GEMINI_API_KEY is not configured in environment.' };
  }

  let lastError = '';
  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const payload: Record<string, unknown> = {
        contents,
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 1400,
        },
      };
      if (systemInstruction) {
        payload.systemInstruction = {
          parts: [{ text: systemInstruction }],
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
        lastError = `${model} HTTP ${res.status}: ${errBody.slice(0, 180)}`;
        continue;
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim();
      if (text) return { text, modelUsed: model };
      lastError = `${model} returned empty candidate.`;
    } catch (err) {
      clearTimeout(timer);
      lastError = err instanceof Error ? err.message : 'Network error';
    }
  }
  return { text: null, errorDetail: lastError || 'Gemini request failed.' };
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
    return {
      aiSummary: fallbackSummary,
      keywords: fallbackKeywords,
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
  "summary": "2 concise sentences describing exact subject, formulas, dates, or topics inside",
  "keywords": ["word1", "word2", "...8 to 14 searchable lowercase terms"],
  "facts": [
    {"title": "Short concept/formula/notice title", "fact": "Self-contained factual statement learned from this file for future Q&A", "category": "Subject or Campus category"}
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

    const { text: raw } = await callGeminiGenerateContent([{ role: 'user', parts }], undefined, 9500);
    if (raw) {
      const cleaned = raw.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as {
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

        return {
          aiSummary: String(parsed.summary || params.description || params.title || params.fileName).trim(),
          keywords: combinedKw,
          learnedFacts: parsedFacts.length > 0 ? parsedFacts : heuristicFacts,
        };
      }
    }
  } catch {}

  return {
    aiSummary:
      params.description?.trim() ||
      (params.extractedText ? params.extractedText.replace(/\s+/g, ' ').trim().slice(0, 200) : `${params.title || params.fileName}`),
    keywords: fallbackKeywords,
    learnedFacts: heuristicFacts,
  };
}

/**
 * Distills new reusable campus/study facts from natural conversations or explicit teaching prompts
 * so Gemini continuously learns more over time.
 */
export async function extractAndLearnFromChatWithGemini(params: {
  userQuery: string;
  assistantReply: string;
  userName: string;
  isBoss: boolean;
}): Promise<Array<{ title: string; fact: string; category: string }>> {
  const qLower = params.userQuery.toLowerCase();
  const looksInformative =
    /\b(remember|learn this|note that|yaad rakhna|update|cancel|reschedul|tomorrow|assignment due|deadline|room changed|formula|definition|trick|means)\b/i.test(
      qLower
    ) || (params.isBoss && params.userQuery.length >= 28);

  if (!looksInformative) return [];

  // Explicit offline-friendly remember command
  const explicitMatch = params.userQuery.match(/^(?:remember(?:\s+that)?|note(?:\s+that)?|learn(?:\s+that)?|yaad\s+rakhna)\s*[:\-]?\s*(.+)$/i);
  if (!isGeminiConfigured()) {
    if (explicitMatch && explicitMatch[1].trim().length >= 10) {
      return [
        {
          title: `Note from ${params.userName}`,
          fact: explicitMatch[1].trim(),
          category: params.isBoss ? 'Boss Decree' : 'Student Note',
        },
      ];
    }
    return [];
  }

  try {
    const prompt = `Decide if the following message introduces a durable campus fact, schedule change, study formula, deadline, or portal update worth remembering long-term.
Ignore casual greetings, jokes, or simple look-ups of already-known static data.
User (${params.isBoss ? 'Boss ikA / Admin' : params.userName}): "${params.userQuery}"
Assistant Reply Summary: "${params.assistantReply.slice(0, 500)}"

Respond STRICTLY in JSON (no markdown fences):
{"shouldLearn":true|false,"facts":[{"title":"...","fact":"...","category":"Schedule|Study|Campus|Admin"}]}`;

    const { text } = await callGeminiGenerateContent([{ role: 'user', parts: [{ text: prompt }] }], undefined, 6000);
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
      .map((f) => ({
        title: String(f.title || 'Learned Update').trim(),
        fact: String(f.fact).trim(),
        category: String(f.category || 'Campus').trim(),
      }));
  } catch {
    return [];
  }
}

/**
 * Generates an intelligent reply via Gemini Free API grounded in ALL website data,
 * live client telemetry, learned knowledge memory, and uploaded files.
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
}): Promise<{ reply: string | null; modelUsed?: string; errorDetail?: string }> {
  if (!isGeminiConfigured()) {
    return { reply: null, errorDetail: 'GEMINI_API_KEY not configured.' };
  }

  const snap = params.liveSiteSnapshot;
  const liveSnapshotText = snap
    ? [
        snap.currentClass ? `Current Class Now: ${snap.currentClass}${snap.currentRoom ? ` (${snap.currentRoom})` : ''}` : null,
        snap.playingSong ? `Currently Playing Song: ${snap.playingSong}` : null,
        snap.activeTheme ? `Active UI Theme: ${snap.activeTheme} (${snap.skyPhase || 'live sky'})` : null,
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
          .slice(0, 14)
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
      ? `\nMATCHED UPLOADED FILES (Full Extracted Context — use directly and cite IDs carefully):\n${params.matchedFiles
          .map(
            (f, idx) =>
              `${idx + 1}. ID: ${f.id} | Title: "${f.title}" | Filename: "${f.fileName}" | Tile: ${f.tile} | Summary: "${f.aiSummary || f.description || 'N/A'}" | Keywords: ${(f.keywords || []).join(', ')}${
                f.extractedText ? `\nExtracted Text:\n${f.extractedText.slice(0, 2500)}` : ''
              }`
          )
          .join('\n\n')}`
      : '';

  const systemInstruction = `You are "ikA AI Oracle" powered by Google Gemini inside ikA's World (ABES Engineering College portal built by Supreme Boss ikA).
User: ${params.isBoss ? 'Supreme Boss ikA (Creator & Admin, Akshit Singh)' : `${params.userName} (Section ${params.section})`}.
Tone: Crisp, intelligent, friendly Hinglish + clear technical English for study/code concepts. Direct & structured with clean bullets.

STRICT GROUNDING & CAPABILITIES:
1. You have FULL knowledge of EVERY page, timetable, faculty dossier, canteen item rate, MT-2 datesheet, syllabus, paper link, playlist, placement stat, marketplace item, and portal rule below. For ANY question about this college/website, answer with exact numbers, room codes, rupee rates, names, and links from this verified data ONLY — NEVER guess or hallucinate campus facts.
2. When referencing official PDFs/papers, you may include download cards on their own line using exact syntax: [DOWNLOAD_PAPER|Display Title|/path.pdf]. Notice matched uploaded files are attached automatically by the server, so DO NOT invent fake [UPLOADED_FILE|...] IDs.
3. You also have continuous Learned Knowledge Memory extracted from uploads and past sessions — use it seamlessly! If the user asks to remember/note a new campus fact, confirm that you learned it.
4. If the user asks about a general study concept, coding question, or world topic not in the portal database, teach it clearly and accurately using Gemini's broader knowledge.

=== COMPLETE PORTAL KNOWLEDGE BASE ===
${params.websiteKnowledgeDigest}

=== LIVE WEBSITE STATE RIGHT NOW ===
${liveSnapshotText}

=== CONTINUOUSLY LEARNED KNOWLEDGE MEMORY (${params.learnedFacts.length} facts) ===
${learnedBlock}

=== UPLOADED CAMPUS VAULT CATALOG (${params.allUploadsCatalog.length} files) ===
${catalogBlock}
${matchedDetailsBlock}`;

  const trimmedHistory = params.history
    .slice(-8, -1)
    .filter((m) => m.content && !m.content.includes('[SUGGESTIONS|'))
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, 900) }],
    }));

  const userParts: Array<Record<string, unknown>> = [{ text: params.userQuery }];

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

  const contents = [...trimmedHistory, { role: 'user', parts: userParts }];
  const res = await callGeminiGenerateContent(contents, systemInstruction, 16000);
  return { reply: res.text, modelUsed: res.modelUsed, errorDetail: res.errorDetail };
}
