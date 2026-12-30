import { NextRequest, NextResponse } from 'next/server';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { readCloudJson, writeCloudJson } from '@/lib/cloudJsonStore';
import { getVerifiedSession } from '@/lib/serverAuth';
import {
  createEmptyStudentPrefs,
  mergeStudentPrefs,
  normalizeSyncAdmissionNo,
  sanitizeStudentPrefs,
  type StudentSyncedPrefs,
} from '@/lib/studentPrefsSync';

export const maxDuration = 20;

interface StudentPrefsStore {
  version: number;
  byStudent: Record<string, StudentSyncedPrefs>;
}

const PREFS_CLOUD_OPTS = {
  kvKey: 'ika_student_prefs_v1',
  blobPath: 'ika_student_prefs_v1.json',
  githubPath: 'student_prefs_v1.json',
  commitMessage: 'chore: sync student prefs across devices',
};

const DATA_DIR = join(process.cwd(), 'data');
const DATA_FILE = join(DATA_DIR, 'student_prefs.json');

const gStore = globalThis as unknown as {
  __IKA_STUDENT_PREFS_STORE__?: StudentPrefsStore;
  __IKA_STUDENT_PREFS_LOADED_AT__?: number;
};

function readDiskStore(): StudentPrefsStore | null {
  try {
    if (existsSync(DATA_FILE)) {
      const parsed = JSON.parse(readFileSync(DATA_FILE, 'utf8')) as StudentPrefsStore;
      if (parsed && typeof parsed.byStudent === 'object') {
        return parsed;
      }
    }
  } catch {}
  return null;
}

function writeDiskStore(store: StudentPrefsStore): void {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DATA_FILE, JSON.stringify(store), 'utf8');
  } catch {}
}

async function getPrefsStore(forceRefresh = false): Promise<StudentPrefsStore> {
  const now = Date.now();
  const cacheAge = now - (gStore.__IKA_STUDENT_PREFS_LOADED_AT__ || 0);
  if (!forceRefresh && gStore.__IKA_STUDENT_PREFS_STORE__ && cacheAge < 8000) {
    return gStore.__IKA_STUDENT_PREFS_STORE__;
  }

  const cloud = await readCloudJson<StudentPrefsStore>(PREFS_CLOUD_OPTS);
  if (cloud && typeof cloud.byStudent === 'object') {
    gStore.__IKA_STUDENT_PREFS_STORE__ = cloud;
    gStore.__IKA_STUDENT_PREFS_LOADED_AT__ = now;
    return cloud;
  }

  if (gStore.__IKA_STUDENT_PREFS_STORE__) {
    return gStore.__IKA_STUDENT_PREFS_STORE__;
  }

  const disk = readDiskStore();
  if (disk) {
    gStore.__IKA_STUDENT_PREFS_STORE__ = disk;
    gStore.__IKA_STUDENT_PREFS_LOADED_AT__ = now;
    return disk;
  }

  const empty: StudentPrefsStore = { version: 1, byStudent: {} };
  gStore.__IKA_STUDENT_PREFS_STORE__ = empty;
  gStore.__IKA_STUDENT_PREFS_LOADED_AT__ = now;
  return empty;
}

export async function GET(req: NextRequest) {
  const session = getVerifiedSession(req);
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const adm = normalizeSyncAdmissionNo(searchParams.get('admissionNo') || session.adm);
  if (!adm) {
    return NextResponse.json({ ok: false, error: 'Invalid admissionNo' }, { status: 400 });
  }
  if (!session.isBoss && session.adm !== adm) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  // Always check ETag-backed cloud store so Laptop & Mobile never read stale cross-lambda copies
  // (readCloudJson uses If-None-Match 304 on Blob when nothing changed -> minimal bandwidth!)
  const store = await getPrefsStore(true);
  const prefs = store.byStudent[adm] ? sanitizeStudentPrefs(store.byStudent[adm]) : createEmptyStudentPrefs();

  return NextResponse.json(
    { ok: true, admissionNo: adm, prefs, exists: Boolean(store.byStudent[adm]) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const session = getVerifiedSession(req);
    if (!session) {
      return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
    }
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      const txt = await req.text();
      rawBody = txt ? JSON.parse(txt) : {};
    }
    const body = rawBody as {
      admissionNo?: string;
      prefs?: unknown;
    };
    const adm = normalizeSyncAdmissionNo(body?.admissionNo || session.adm);
    if (!adm) {
      return NextResponse.json({ ok: false, error: 'Invalid admissionNo' }, { status: 400 });
    }
    if (!session.isBoss && session.adm !== adm) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    }

    const incoming = sanitizeStudentPrefs(body?.prefs);
    const store = await getPrefsStore(true);
    const existing = store.byStudent[adm] ? sanitizeStudentPrefs(store.byStudent[adm]) : createEmptyStudentPrefs();
    const merged = mergeStudentPrefs(incoming, existing);

    const prevSerialized = JSON.stringify(existing);
    const nextSerialized = JSON.stringify(merged);
    if (prevSerialized === nextSerialized && store.byStudent[adm]) {
      return NextResponse.json({ ok: true, admissionNo: adm, prefs: merged, unchanged: true });
    }

    const nextStore: StudentPrefsStore = {
      version: 1,
      byStudent: {
        ...store.byStudent,
        [adm]: merged,
      },
    };
    gStore.__IKA_STUDENT_PREFS_STORE__ = nextStore;
    gStore.__IKA_STUDENT_PREFS_LOADED_AT__ = Date.now();
    writeDiskStore(nextStore);

    const cloudSaved = await writeCloudJson(PREFS_CLOUD_OPTS, nextStore);
    return NextResponse.json({ ok: true, admissionNo: adm, prefs: merged, cloudSaved });
  } catch {
    return NextResponse.json({ ok: false, error: 'Failed to save student prefs' }, { status: 500 });
  }
}
