export interface GeminiAnalyzedUpload {
  aiSummary: string;
  keywords: string[];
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
  timeoutMs = 12000
): Promise<string | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const payload: Record<string, unknown> = {
        contents,
        generationConfig: {
          temperature: 0.55,
          maxOutputTokens: 1024,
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
        // Fallback to next free-tier model if rate-limited or unavailable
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
      if (text) return text;
    } catch {
      clearTimeout(timer);
    }
  }
  return null;
}

/**
 * Uses free Gemini Flash Vision/Document understanding when GEMINI_API_KEY is present
 * to extract summary + search keywords for any uploaded image, PDF, or text file.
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
    params.extractedText?.slice(0, 600),
  ]);

  if (!isGeminiConfigured()) {
    const fallbackSummary =
      params.description?.trim() ||
      (params.extractedText
        ? params.extractedText.replace(/\s+/g, ' ').trim().slice(0, 180)
        : `${params.title || params.fileName} (${params.mimeType})`);
    return {
      aiSummary: fallbackSummary,
      keywords: fallbackKeywords,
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
${params.extractedText ? `Extracted Text:\n${params.extractedText.slice(0, 3500)}\n` : ''}
Respond STRICTLY in JSON (no markdown fences):
{"summary":"1-2 crisp sentences describing exact topics, subject, dates, or questions inside","keywords":["word1","word2",...8 to 12 searchable lowercase terms]}`,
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

    const raw = await callGeminiGenerateContent([{ role: 'user', parts }], undefined, 7500);
    if (raw) {
      const cleaned = raw.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as { summary?: string; keywords?: string[] };
        const combinedKw = Array.from(
          new Set([
            ...(params.userKeywords || []).map((k) => k.toLowerCase()),
            ...(Array.isArray(parsed.keywords) ? parsed.keywords.map((k) => String(k).toLowerCase().trim()) : []),
            ...fallbackKeywords,
          ])
        )
          .filter(Boolean)
          .slice(0, 16);
        return {
          aiSummary: String(parsed.summary || params.description || params.title || params.fileName).trim(),
          keywords: combinedKw,
        };
      }
    }
  } catch {}

  return {
    aiSummary:
      params.description?.trim() ||
      (params.extractedText ? params.extractedText.replace(/\s+/g, ' ').trim().slice(0, 180) : `${params.title || params.fileName}`),
    keywords: fallbackKeywords,
  };
}

/**
 * Generates an intelligent Campus AI reply via Gemini Free API, aware of matched uploaded files
 * (including reading visual images or extracted PDF/text notes directly).
 */
export async function generateGeminiChatReply(params: {
  userQuery: string;
  history: Array<{ role: string; content: string }>;
  userName: string;
  section: string;
  isBoss: boolean;
  matchedFiles: UploadedFileContextItem[];
  totalUploadedCount: number;
}): Promise<string | null> {
  if (!isGeminiConfigured()) return null;

  const systemInstruction = `You are "ikA AI Oracle", the smart Hinglish + English assistant for ABES Engineering College (Sections CSE-2 & CSE-8) built by Boss ikA.
- Style: Helpful, sharp, friendly, student-centric Hinglish + clear structured English for technical/exam explanations. Keep answers crisp and directly actionable.
- User talking to you: ${params.isBoss ? 'Supreme Boss ikA (creator & admin)' : `${params.userName} (${params.section})`}.
- Uploaded Campus Vault currently has ${params.totalUploadedCount} file(s).
${
  params.matchedFiles.length > 0
    ? `\nRelevant uploaded files found for this query:\n${params.matchedFiles
        .map(
          (f, idx) =>
            `${idx + 1}. ID: ${f.id} | Title: "${f.title}" | Filename: "${f.fileName}" | Tile: ${f.tile} | Summary: "${f.aiSummary || f.description || 'N/A'}" | Keywords: ${(f.keywords || []).join(', ')}${
              f.extractedText ? `\nExcerpt: ${f.extractedText.slice(0, 2200)}` : ''
            }`
        )
        .join('\n\n')}\nUse the uploaded file details directly to explain what is inside them clearly! Do NOT invent fake file contents.`
    : '\nIf the user asks generally about studies, coding, C++, Maths, Physics, AI, college advice, or campus life, help them thoroughly.'
}`;

  const trimmedHistory = params.history
    .slice(-6, -1)
    .filter((m) => m.content && !m.content.includes('[SUGGESTIONS|'))
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, 800) }],
    }));

  const userParts: Array<Record<string, unknown>> = [{ text: params.userQuery }];

  // Pass top matched visual/PDF inlineData directly to Gemini so it literally understands images/PDFs when asked!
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
  return callGeminiGenerateContent(contents, systemInstruction, 14000);
}
