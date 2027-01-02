'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { TileUploadItem } from '@/app/api/upload/route';
import {
  getUploadFolderMeta,
  isAssignmentUpload,
  isSubjectInAcademicGroup,
  openInAppDocument,
  resolveAcademicGroup,
  resolveUploadFolder,
  type UploadFolderId,
} from '@/lib/academicLive';
import {
  buildFileShareUrl,
  extractAssignmentDueDate,
  getDueStatusInfo,
  isTrackableAssignment,
  loadCompletedAssignments,
  saveCompletedAssignments,
  shareDirectLink,
} from '@/lib/assignmentMeta';
import {
  formatResourceRefLabel,
  isItemVisibleToUser,
  matchUploadedFilesDetailed,
  sortUploadsNaturally,
} from '@/lib/fileIntentEngine';
import {
  isCollegeLibraryItem,
  isOfficeDownloadOnly,
  resolveUploadUnit,
  type UploadUnitMeta,
} from '@/lib/collegeLibrary';
import { closeNavLayer, useNavBackLayer } from '@/lib/navStack';
import {
  IconBack,
  IconChecklist,
  IconChevronRight,
  IconClose,
  IconFolder,
  IconPapers,
  IconSearch,
  IconSparkles,
} from './MobileIcons';

interface FoldersExplorerProps {
  uploads: TileUploadItem[];
  isBoss: boolean;
  userSection?: string;
  bossEmail?: string;
  onDelete?: (id: string) => void;
  onOpenUploadModal?: (tileId: string) => void;
  onAskAi?: (prompt: string) => void;
  onBackHome: () => void;
  onOpenPapers?: () => void;
}

type SmartBucketId =
  | 'all'
  | 'experiments'
  | 'assignments'
  | 'notes'
  | 'papers'
  | 'other';

function isExperimentUpload(u: TileUploadItem): boolean {
  const meta = `${u.title || ''} ${u.fileName || ''} ${u.badge || ''} ${(u.keywords || []).join(' ')} ${u.description || ''}`.toLowerCase();
  return /\b(experiments?|expts?|exp[\s._\-]*\d*|practicals?|prac[\s._\-]*\d*|lab[\s._\-]*(?:manual|sheet|file|report|record|\d))\b/i.test(meta);
}

function isNotesUpload(u: TileUploadItem): boolean {
  const meta = `${u.title || ''} ${u.fileName || ''} ${u.badge || ''} ${(u.keywords || []).join(' ')}`.toLowerCase();
  return /\b(notes?|study\s*notes|lecture|handbook|summary|unit[\s._\-]*\d+)\b/i.test(meta) && !isAssignmentUpload(u) && !isExperimentUpload(u);
}

function isPaperUpload(u: TileUploadItem): boolean {
  if (u.tile === 'papers' && !isNotesUpload(u) && !isExperimentUpload(u)) return true;
  const meta = `${u.title || ''} ${u.fileName || ''} ${u.badge || ''}`.toLowerCase();
  return /\b(pyq|pyqs|mt[\s\-]?[12]|end[\s\-]*(?:term|sem)|question\s*paper|sample\s*paper)\b/i.test(meta);
}

function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileTypeChip(fileType: TileUploadItem['fileType']): { label: string; cls: string } {
  switch (fileType) {
    case 'pdf':
      return { label: 'PDF', cls: 'bg-rose-500/15 text-rose-200 border-rose-400/25' };
    case 'image':
      return { label: 'IMG', cls: 'bg-sky-500/15 text-sky-200 border-sky-400/25' };
    case 'code':
      return { label: 'CODE', cls: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25' };
    case 'archive':
      return { label: 'ZIP', cls: 'bg-amber-500/15 text-amber-200 border-amber-400/25' };
    default:
      return { label: 'DOC', cls: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/25' };
  }
}

function openUploadSafely(item: TileUploadItem) {
  if (typeof window === 'undefined') return;
  if (isOfficeDownloadOnly(item.fileName)) {
    triggerDownload(item);
    return;
  }
  const fallbackUrl = `/api/upload?fileId=${encodeURIComponent(item.id)}`;
  const downloadUrl = item.dataUrl || `${fallbackUrl}&download=1`;
  const isAssgn = isAssignmentUpload(item) && isTrackableAssignment(item);
  const dueIso = extractAssignmentDueDate(item) || undefined;

  if (item.dataUrl) {
    try {
      const parts = item.dataUrl.split(',');
      const mime = parts[0].match(/:(.*?);/)?.[1] || item.mimeType || 'application/octet-stream';
      const raw = atob(parts[1]);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mime });
      openInAppDocument({
        url: URL.createObjectURL(blob),
        downloadUrl,
        title: item.title,
        fileName: item.fileName,
        mimeType: mime,
        uploadId: item.id,
        isAssignment: isAssgn,
        dueDate: dueIso,
      });
      return;
    } catch {}
  }

  if (
    item.fileUrl &&
    !item.fileUrl.startsWith('data:') &&
    !item.fileUrl.includes('.private.blob.vercel-storage.com')
  ) {
    openInAppDocument({
      url: item.fileUrl,
      downloadUrl: item.fileUrl,
      title: item.title,
      fileName: item.fileName,
      mimeType: item.mimeType,
      uploadId: item.id,
      isAssignment: isAssgn,
      dueDate: dueIso,
    });
    return;
  }

  openInAppDocument({
    url: fallbackUrl,
    downloadUrl,
    title: item.title,
    fileName: item.fileName,
    mimeType: item.mimeType,
    uploadId: item.id,
    isAssignment: isAssgn,
    dueDate: dueIso,
  });
}

function triggerDownload(item: TileUploadItem) {
  if (typeof window === 'undefined') return;
  const url =
    item.dataUrl ||
    (item.fileUrl && !item.fileUrl.includes('.private.blob.vercel-storage.com')
      ? item.fileUrl
      : `/api/upload?fileId=${encodeURIComponent(item.id)}&download=1`);
  const a = document.createElement('a');
  a.href = url;
  a.download = item.fileName || item.title || 'campus-file';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export default function FoldersExplorer({
  uploads,
  isBoss,
  userSection,
  bossEmail,
  onDelete,
  onOpenUploadModal,
  onAskAi,
  onBackHome,
  onOpenPapers,
}: FoldersExplorerProps) {
  const [activeBucket, setActiveBucket] = useState<SmartBucketId | null>(null);
  const [activeSubject, setActiveSubject] = useState<UploadFolderId | null>(null);
  const [activeUnit, setActiveUnit] = useState<UploadUnitMeta['id'] | null>(null);
  const [showAllInBucket, setShowAllInBucket] = useState(false);
  const [showAllInSubject, setShowAllInSubject] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bossSection, setBossSection] = useState<
    'all' | 'CSE-2' | 'CSE-8' | 'CSE-12' | 'CSE-4' | 'CSE-7' | 'CSE-11' | 'AIML-3'
  >('all');
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [draftDueDate, setDraftDueDate] = useState<string>('');

  useEffect(() => {
    setCompletedMap(loadCompletedAssignments());
    const syncDone = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, boolean>>).detail;
      setCompletedMap(detail || loadCompletedAssignments());
    };
    window.addEventListener('ika:assignments-updated', syncDone);
    return () => window.removeEventListener('ika:assignments-updated', syncDone);
  }, []);

  const handleToggleDone = (id: string) => {
    const next = { ...completedMap };
    if (next[id]) delete next[id];
    else next[id] = true;
    setCompletedMap(next);
    saveCompletedAssignments(next);
  };

  const handleSaveBossDate = async (id: string) => {
    try {
      const res = await fetch('/api/upload', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'SET_DUE_DATE', dueDate: draftDueDate || '' }),
      });
      const data = (await res.json()) as { success?: boolean; uploads?: TileUploadItem[] };
      if (data.success && Array.isArray(data.uploads)) {
        window.dispatchEvent(new CustomEvent('ika:uploads-updated', { detail: data.uploads }));
      }
    } finally {
      setEditingDateId(null);
    }
  };

  const activeGroupFilter = useMemo(() => {
    if (!isBoss) return resolveAcademicGroup(userSection);
    if (bossSection === 'all') return null;
    return resolveAcademicGroup(bossSection);
  }, [isBoss, userSection, bossSection]);

  const visibleUploads = useMemo(() => {
    return uploads.filter((u) => {
      if (!isItemVisibleToUser(u, userSection, isBoss, false)) return false;
      if (isBoss && bossSection !== 'all') {
        const isCommon = !u.targetSection || u.targetSection === 'both' || String(u.targetSection) === 'all';
        if (!isCommon && String(u.targetSection) !== bossSection) return false;
      }
      if (activeGroupFilter && !isSubjectInAcademicGroup(resolveUploadFolder(u), activeGroupFilter)) {
        return false;
      }
      return true;
    });
  }, [uploads, userSection, isBoss, bossSection, activeGroupFilter]);

  const smartBuckets = useMemo(() => {
    const experiments = sortUploadsNaturally(visibleUploads.filter(isExperimentUpload));
    const assignments = sortUploadsNaturally(visibleUploads.filter((u) => isAssignmentUpload(u) && !isExperimentUpload(u)));
    const notes = sortUploadsNaturally(visibleUploads.filter(isNotesUpload));
    const papers = sortUploadsNaturally(visibleUploads.filter((u) => isPaperUpload(u) && !isExperimentUpload(u)));
    const covered = new Set([...experiments, ...assignments, ...notes, ...papers].map((u) => u.id));
    const other = sortUploadsNaturally(visibleUploads.filter((u) => !covered.has(u.id)));
    return {
      all: sortUploadsNaturally(visibleUploads),
      experiments,
      assignments,
      notes,
      papers,
      other,
    };
  }, [visibleUploads]);

  const subjectFolders = useMemo(() => {
    const map = new Map<UploadFolderId, TileUploadItem[]>();
    for (const u of visibleUploads) {
      const fid = resolveUploadFolder(u);
      const list = map.get(fid) || [];
      list.push(u);
      map.set(fid, list);
    }
    return Array.from(map.entries())
      .map(([id, items]) => ({
        meta: getUploadFolderMeta(id),
        items: sortUploadsNaturally(items),
      }))
      .sort((a, b) => b.items.length - a.items.length);
  }, [visibleUploads]);

  const activeCategoryLabel = useMemo(() => {
    switch (activeBucket) {
      case 'all': return 'All Shared Files';
      case 'experiments': return 'Experiments & Labs';
      case 'assignments': return 'Assignments';
      case 'notes': return 'Notes & Units';
      case 'papers': return 'Papers & PYQs';
      case 'other': return 'Other & Notices';
      default: return 'Folders';
    }
  }, [activeBucket]);

  // Subject folders inside the currently selected category (Experiments / Assignments / Notes / Papers)
  const bucketSubjectFolders = useMemo(() => {
    if (!activeBucket || activeBucket === 'all') return [];
    const itemsInBucket = smartBuckets[activeBucket] || [];
    const map = new Map<UploadFolderId, TileUploadItem[]>();
    for (const u of itemsInBucket) {
      const fid = resolveUploadFolder(u);
      const list = map.get(fid) || [];
      list.push(u);
      map.set(fid, list);
    }
    return Array.from(map.entries())
      .map(([id, items]) => ({
        meta: getUploadFolderMeta(id),
        items: sortUploadsNaturally(items),
      }))
      .sort((a, b) => b.items.length - a.items.length);
  }, [activeBucket, smartBuckets]);

  const subjectBaseList = useMemo(() => {
    if (activeBucket && activeBucket !== 'all' && activeSubject) {
      return (smartBuckets[activeBucket] || []).filter(
        (u) => resolveUploadFolder(u) === activeSubject
      );
    }
    if (activeSubject) {
      return subjectFolders.find((f) => f.meta.id === activeSubject)?.items || [];
    }
    if (activeBucket) {
      return smartBuckets[activeBucket] || [];
    }
    return smartBuckets.all;
  }, [activeBucket, activeSubject, smartBuckets, subjectFolders]);

  // Unit-wise folders inside the selected subject (Unit 1–5 + General / Labs & Papers)
  const unitFolders = useMemo(() => {
    if (!activeSubject) return [];
    const map = new Map<UploadUnitMeta['id'], { meta: UploadUnitMeta; items: TileUploadItem[] }>();
    for (const u of subjectBaseList) {
      const um = resolveUploadUnit(u);
      const entry = map.get(um.id);
      if (entry) {
        entry.items.push(u);
      } else {
        map.set(um.id, { meta: um, items: [u] });
      }
    }
    return Array.from(map.values())
      .map((e) => ({ meta: e.meta, items: sortUploadsNaturally(e.items) }))
      .sort((a, b) => a.meta.order - b.meta.order);
  }, [activeSubject, subjectBaseList]);

  const activeUnitLabel = useMemo(() => {
    if (!activeUnit) return '';
    return unitFolders.find((u) => u.meta.id === activeUnit)?.meta.label || activeUnit;
  }, [activeUnit, unitFolders]);

  const activeFolderLabel = useMemo(() => {
    if (activeBucket && activeBucket !== 'all' && activeSubject) {
      const subj = getUploadFolderMeta(activeSubject).shortLabel;
      return activeUnit
        ? `${activeCategoryLabel} / ${subj} / ${activeUnitLabel}`
        : `${activeCategoryLabel} / ${subj}`;
    }
    if (activeSubject) {
      const subj = getUploadFolderMeta(activeSubject).label;
      return activeUnit ? `${subj} / ${activeUnitLabel}` : subj;
    }
    return activeCategoryLabel;
  }, [activeBucket, activeCategoryLabel, activeSubject, activeUnit, activeUnitLabel]);

  const baseList = useMemo(() => {
    if (activeSubject && activeUnit) {
      return subjectBaseList.filter((u) => resolveUploadUnit(u).id === activeUnit);
    }
    return subjectBaseList;
  }, [activeSubject, activeUnit, subjectBaseList]);

  const trimmedQuery = searchQuery.trim();
  const searchResult = useMemo(() => {
    if (!trimmedQuery) return null;
    return matchUploadedFilesDetailed(trimmedQuery, baseList, userSection, isBoss);
  }, [trimmedQuery, baseList, userSection, isBoss]);

  const shownFiles = searchResult ? searchResult.exactMatches : baseList;
  const isCategorySubfoldersView = Boolean(
    activeBucket &&
      activeBucket !== 'all' &&
      !activeSubject &&
      !showAllInBucket &&
      !trimmedQuery &&
      bucketSubjectFolders.length > 1
  );
  // Only split into Unit-wise subfolders when there are enough files (>= 5) across >= 2 unit groups
  const isUnitSubfoldersView = Boolean(
    activeSubject &&
      !activeUnit &&
      !showAllInSubject &&
      !trimmedQuery &&
      subjectBaseList.length >= 5 &&
      unitFolders.length > 1
  );
  const isFolderPicked = Boolean(activeBucket || activeSubject);
  const isNestedInCategory = Boolean(activeBucket && activeBucket !== 'all' && (activeSubject || showAllInBucket));
  const isNestedInUnit = Boolean(activeSubject && (activeUnit || showAllInSubject));
  const isDrilledIn = Boolean(isFolderPicked || trimmedQuery);

  const resetFolderDrill = () => {
    setActiveBucket(null);
    setActiveSubject(null);
    setActiveUnit(null);
    setShowAllInBucket(false);
    setShowAllInSubject(false);
    setSearchQuery('');
  };

  const stepBackInsideCategory = () => {
    setActiveSubject(null);
    setActiveUnit(null);
    setShowAllInBucket(false);
    setShowAllInSubject(false);
    setSearchQuery('');
  };

  const stepBackInsideSubject = () => {
    setActiveUnit(null);
    setShowAllInSubject(false);
    setSearchQuery('');
  };

  // Ordered back layers: Unit -> Subject -> Category -> Folders Home
  useNavBackLayer(isFolderPicked, 'folders:drill', resetFolderDrill, 'subview');
  useNavBackLayer(isNestedInCategory, 'folders:subject-drill', stepBackInsideCategory, 'subview');
  useNavBackLayer(isNestedInUnit, 'folders:unit-drill', stepBackInsideSubject, 'subview');

  const primaryCards: Array<{
    id: SmartBucketId;
    title: string;
    subtitle: string;
    count: number;
    tone: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'experiments',
      title: 'Experiments',
      subtitle: 'Labs & practicals',
      count: smartBuckets.experiments.length,
      tone: 'bg-cyan-500/15 border-cyan-400/25 text-cyan-300',
      icon: <IconSparkles className="w-[18px] h-[18px]" />,
    },
    {
      id: 'assignments',
      title: 'Assignments',
      subtitle: 'Sheets & solved',
      count: smartBuckets.assignments.length,
      tone: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300',
      icon: <IconChecklist className="w-[18px] h-[18px]" />,
    },
    {
      id: 'notes',
      title: 'Notes & Units',
      subtitle: 'Study material',
      count: smartBuckets.notes.length,
      tone: 'bg-indigo-500/15 border-indigo-400/25 text-indigo-300',
      icon: <IconFolder className="w-[18px] h-[18px]" />,
    },
    {
      id: 'papers',
      title: 'Papers & PYQs',
      subtitle: 'Uploaded exams',
      count: smartBuckets.papers.length,
      tone: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
      icon: <IconPapers className="w-[18px] h-[18px]" />,
    },
  ];

  const handleUploadFromFolder = () => {
    if (!onOpenUploadModal) return;
    if (activeBucket === 'assignments') onOpenUploadModal('assignments');
    else if (activeBucket === 'papers') onOpenUploadModal('papers');
    else onOpenUploadModal('home');
  };

  return (
    <div
      data-testid="folders-explorer-view"
      className="flex-1 w-full h-full overflow-y-auto px-4 sm:px-6 py-4 sm:py-6 flex justify-center"
    >
      <div className="w-full max-w-4xl space-y-5 pb-10 live-stagger-1">
        {/* Clean Modern Header (top-level back already lives in mobile header) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (isNestedInUnit) {
                  closeNavLayer('folders:unit-drill', stepBackInsideSubject);
                } else if (isNestedInCategory) {
                  closeNavLayer('folders:subject-drill', stepBackInsideCategory);
                } else if (isFolderPicked) {
                  closeNavLayer('folders:drill', resetFolderDrill);
                } else if (trimmedQuery) {
                  setSearchQuery('');
                } else {
                  onBackHome();
                }
              }}
              className={`${
                isDrilledIn ? 'flex' : 'hidden md:flex'
              } w-9 h-9 rounded-full modern-glass items-center justify-center text-slate-200 hover:text-white cursor-pointer active:scale-95 transition flex-shrink-0`}
              aria-label={
                isNestedInUnit
                  ? `Back to ${getUploadFolderMeta(activeSubject!).shortLabel} Units`
                  : isNestedInCategory
                  ? `Back to ${activeCategoryLabel}`
                  : isDrilledIn
                  ? 'Back to Folders'
                  : 'Back to Home'
              }
            >
              <IconBack className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-white truncate">
                {activeFolderLabel}
              </h1>
              <p className="text-[12px] text-slate-400">
                {isCategorySubfoldersView
                  ? `${shownFiles.length} ${shownFiles.length === 1 ? 'file' : 'files'} · ${bucketSubjectFolders.length} subject folders`
                  : isUnitSubfoldersView
                  ? `${shownFiles.length} ${shownFiles.length === 1 ? 'file' : 'files'} · ${unitFolders.length} unit folders`
                  : isDrilledIn
                  ? `${shownFiles.length} ${shownFiles.length === 1 ? 'file' : 'files'} · Sorted cleanly`
                  : `${visibleUploads.length} shared ${visibleUploads.length === 1 ? 'file' : 'files'}${
                      activeGroupFilter
                        ? ` · ${activeGroupFilter === 'electrical' ? 'Electrical Group' : 'Electronics Group'}`
                        : ' · All Groups'
                    }`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {isBoss && onOpenUploadModal && (
              <button
                type="button"
                onClick={handleUploadFromFolder}
                className="px-3.5 py-2 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-[12px] font-semibold cursor-pointer active:scale-95 transition"
              >
                + Upload
              </button>
            )}
          </div>
        </div>

        {/* Strict Instant Search Bar */}
        <div className="modern-glass rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
          <IconSearch className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exp 8, assignment 3, unit 2, bee..."
            aria-label="Search files and folders"
            className="flex-1 min-w-0 bg-transparent text-base sm:text-sm text-white placeholder-slate-400 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="w-6 h-6 rounded-full bg-white/[0.08] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <IconClose className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Boss Section Filter Pills */}
        {isBoss && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(['all', 'CSE-2', 'CSE-8', 'CSE-12', 'CSE-4', 'CSE-7', 'CSE-11', 'AIML-3'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setBossSection(sec)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer transition whitespace-nowrap ${
                  bossSection === sec
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                }`}
              >
                {sec === 'all' ? 'All Sections' : sec}
              </button>
            ))}
          </div>
        )}

        {/* LEVEL 1: WELL-MANNERED FOLDER GRID */}
        {!isDrilledIn ? (
          <div className="space-y-6">
            {/* Primary Smart Categories */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {primaryCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setActiveSubject(null);
                    setShowAllInBucket(false);
                    setActiveBucket(card.id);
                  }}
                  className="modern-tile p-4 rounded-[22px] text-left flex flex-col items-start justify-between gap-4 cursor-pointer group"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`w-9 h-9 rounded-2xl border flex items-center justify-center ${card.tone}`}>
                      {card.icon}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.08] text-slate-200 tabular-nums">
                      {card.count}
                    </span>
                  </div>
                  <div className="w-full space-y-0.5">
                    <div className="text-[14px] font-semibold text-white truncate">{card.title}</div>
                    <div className="text-[11.5px] text-slate-400 truncate">{card.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Quick All-Files & Subject Folders */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Subject Folders
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSubject(null);
                    setActiveBucket('all');
                  }}
                  className="text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer inline-flex items-center gap-1"
                >
                  <span>View all ({smartBuckets.all.length})</span>
                  <IconChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {subjectFolders.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {subjectFolders.map(({ meta, items }) => (
                    <button
                      key={meta.id}
                      type="button"
                      onClick={() => {
                        setActiveBucket(null);
                        setActiveSubject(meta.id);
                      }}
                      className="modern-tile px-3.5 py-3 rounded-2xl text-left flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-base flex-shrink-0">
                          {meta.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-white truncate">{meta.label}</div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {items.length} {items.length === 1 ? 'file' : 'files'}
                          </div>
                        </div>
                      </div>
                      <IconChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white flex-shrink-0 transition" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="modern-glass rounded-2xl p-6 text-center text-xs text-slate-400">
                  No uploaded files yet. Files uploaded by Boss will automatically sort into neat folders here.
                </div>
              )}

              {onOpenPapers && (
                <button
                  type="button"
                  onClick={onOpenPapers}
                  className="modern-glass w-full px-4 py-3 rounded-2xl text-left flex items-center justify-between gap-3 hover:bg-white/[0.08] transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 flex items-center justify-center flex-shrink-0">
                      <IconPapers className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-white truncate">
                        Official MT-1, MT-2 &amp; End-Term Papers Hub
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        Open exam paper vault with offline caching
                      </div>
                    </div>
                  </div>
                  <IconChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                </button>
              )}
            </div>
          </div>
        ) : isCategorySubfoldersView ? (
          /* LEVEL 2: SUBJECT FOLDERS INSIDE SELECTED CATEGORY */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-400">
                {activeCategoryLabel} · Subject Folders
              </h2>
              <button
                type="button"
                onClick={() => setShowAllInBucket(true)}
                className="text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View all ({shownFiles.length})</span>
                <IconChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {bucketSubjectFolders.map(({ meta, items }) => {
                const folderDoneCount =
                  activeBucket === 'assignments'
                    ? items.filter((i) => isTrackableAssignment(i) && completedMap[i.id]).length
                    : 0;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => {
                      setShowAllInBucket(false);
                      setActiveSubject(meta.id);
                    }}
                    className="modern-tile p-4 rounded-[20px] text-left flex items-center justify-between gap-3 cursor-pointer group micro-card-lift"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-lg flex-shrink-0">
                        {meta.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-white truncate">
                          {meta.label}
                        </div>
                        <div className="text-[11.5px] text-slate-400 truncate">
                          {items.length} {items.length === 1 ? 'file' : 'files'}
                          {folderDoneCount > 0 ? ` · ${folderDoneCount} done` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.10] text-slate-100 tabular-nums">
                        {items.length}
                      </span>
                      <IconChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : isUnitSubfoldersView ? (
          /* LEVEL 3: UNIT-WISE SUBFOLDERS INSIDE SELECTED SUBJECT */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-400">
                {getUploadFolderMeta(activeSubject!).shortLabel} · Unit-Wise Folders
              </h2>
              <button
                type="button"
                onClick={() => {
                  setActiveUnit(null);
                  setShowAllInSubject(true);
                }}
                className="text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View all ({shownFiles.length})</span>
                <IconChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {unitFolders.map(({ meta, items }) => {
                const doneInUnit = items.filter(
                  (i) => isAssignmentUpload(i) && isTrackableAssignment(i) && completedMap[i.id]
                ).length;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => {
                      setShowAllInSubject(false);
                      setActiveUnit(meta.id);
                    }}
                    className="modern-tile p-4 rounded-[20px] text-left flex items-center justify-between gap-3 cursor-pointer group micro-card-lift"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-lg flex-shrink-0">
                        {meta.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-white truncate">
                          {meta.label}
                        </div>
                        <div className="text-[11.5px] text-slate-400 truncate">
                          {items.length} {items.length === 1 ? 'file' : 'files'}
                          {doneInUnit > 0 ? ` · ${doneInUnit} done` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.10] text-slate-100 tabular-nums">
                        {items.length}
                      </span>
                      <IconChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* LEVEL 2/3/4: DRILLED-IN SORTED FILE LIST */
          <div className="space-y-3">
            {isNestedInUnit && unitFolders.length > 1 ? (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => closeNavLayer('folders:unit-drill', stepBackInsideSubject)}
                  className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/[0.08] hover:bg-white/[0.15] text-slate-200 border border-white/12 cursor-pointer whitespace-nowrap transition"
                >
                  ← Units
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveUnit(null);
                    setShowAllInSubject(true);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer whitespace-nowrap transition ${
                    showAllInSubject && !activeUnit
                      ? 'bg-white text-slate-950 font-semibold'
                      : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                  }`}
                >
                  All ({subjectBaseList.length})
                </button>
                {unitFolders.map(({ meta, items }) => (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => {
                      setShowAllInSubject(false);
                      setActiveUnit(meta.id);
                    }}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer whitespace-nowrap transition inline-flex items-center gap-1 ${
                      activeUnit === meta.id
                        ? 'bg-white text-slate-950 font-semibold'
                        : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                    }`}
                  >
                    <span>{meta.shortLabel}</span>
                    <span className="opacity-70">{items.length}</span>
                  </button>
                ))}
              </div>
            ) : isNestedInCategory && bucketSubjectFolders.length > 1 ? (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => closeNavLayer('folders:subject-drill', stepBackInsideCategory)}
                  className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/[0.08] hover:bg-white/[0.15] text-slate-200 border border-white/12 cursor-pointer whitespace-nowrap transition"
                >
                  ← Folders
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSubject(null);
                    setShowAllInBucket(true);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer whitespace-nowrap transition ${
                    showAllInBucket && !activeSubject
                      ? 'bg-white text-slate-950 font-semibold'
                      : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                  }`}
                >
                  All ({activeBucket ? smartBuckets[activeBucket].length : 0})
                </button>
                {bucketSubjectFolders.map(({ meta, items }) => (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => {
                      setShowAllInBucket(false);
                      setActiveSubject(meta.id);
                    }}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer whitespace-nowrap transition inline-flex items-center gap-1 ${
                      activeSubject === meta.id
                        ? 'bg-white text-slate-950 font-semibold'
                        : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                    }`}
                  >
                    <span>{meta.icon}</span>
                    <span>{meta.shortLabel}</span>
                    <span className="opacity-70">{items.length}</span>
                  </button>
                ))}
              </div>
            ) : null}
            {shownFiles.length > 0 ? (
              shownFiles.map((item) => {
                const chip = getFileTypeChip(item.fileType);
                const folderMeta = getUploadFolderMeta(resolveUploadFolder(item));
                const isAssgn = isAssignmentUpload(item);
                const isTrackable = isAssgn && isTrackableAssignment(item);
                const dueIso = extractAssignmentDueDate(item);
                const dueInfo = isTrackable ? getDueStatusInfo(dueIso) : null;
                const isDone = isTrackable && Boolean(completedMap[item.id]);
                return (
                  <div
                    key={item.id}
                    className="modern-glass rounded-2xl p-3.5 sm:p-4 space-y-3 transition hover:border-white/20 micro-card-lift"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold flex-shrink-0 mt-0.5 ${chip.cls}`}
                      >
                        {chip.label}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <h3 className="text-[14px] font-semibold text-white leading-snug">
                            {item.title}
                          </h3>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {isDone && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35">
                                Done ✓
                              </span>
                            )}
                            {dueInfo && !isDone && (
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${dueInfo.badgeClass}`}>
                                ⏰ {dueInfo.chipText}
                              </span>
                            )}
                            {item.targetSection && item.targetSection !== 'both' && item.targetSection !== 'all' && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.08] text-slate-300 flex-shrink-0">
                                {item.targetSection}
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-[11.5px] text-slate-400 truncate">
                          {folderMeta.shortLabel} · {item.fileName}
                          {item.fileSize ? ` · ${formatSize(item.fileSize)}` : ''}
                        </p>
                        {(item.aiSummary || item.description) && (
                          <p className="text-[12px] text-slate-300/90 leading-relaxed line-clamp-2 pt-0.5">
                            {item.aiSummary || item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {isBoss && editingDateId === item.id && (
                      <div className="flex items-center gap-2 flex-wrap pt-1 px-2.5 py-2 rounded-xl bg-black/50 border border-amber-400/35">
                        <span className="text-[11px] font-semibold text-amber-200">Submission Date:</span>
                        <input
                          type="date"
                          value={draftDueDate}
                          onChange={(e) => setDraftDueDate(e.target.value)}
                          className="bg-zinc-900 border border-white/20 rounded-lg px-2 py-1 text-[11px] text-white outline-none [color-scheme:dark]"
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveBossDate(item.id)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 text-black text-[11px] font-bold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingDateId(null)}
                          className="px-2 py-1 rounded-lg bg-white/10 text-slate-300 text-[11px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2 flex-wrap pt-0.5">
                      <button
                        type="button"
                        onClick={() => openUploadSafely(item)}
                        className="px-3.5 py-1.5 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-[12px] font-semibold cursor-pointer active:scale-95 transition"
                      >
                        {isOfficeDownloadOnly(item.fileName) ? 'Download Slides' : 'Open'}
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerDownload(item)}
                        className="px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-[12px] font-medium text-white cursor-pointer active:scale-95 transition"
                      >
                        Download
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await shareDirectLink({
                            url: buildFileShareUrl(item.id),
                            title: item.title,
                            text: `Open "${item.title}" on ABES Campus Oracle`,
                          });
                          if (res !== 'failed') {
                            setSharedId(item.id);
                            window.setTimeout(() => setSharedId((p) => (p === item.id ? null : p)), 2000);
                          }
                        }}
                        className="px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-[12px] font-medium text-emerald-200 cursor-pointer active:scale-95 transition"
                      >
                        {sharedId === item.id ? '✓ Link Copy Hua' : '🔗 Share'}
                      </button>
                      {isTrackable && (
                        <button
                          type="button"
                          onClick={() => handleToggleDone(item.id)}
                          className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium border cursor-pointer active:scale-95 transition ${
                            isDone
                              ? 'bg-emerald-500/25 border-emerald-400/40 text-emerald-100'
                              : 'bg-white/[0.06] border-white/12 text-slate-300 hover:text-white'
                          }`}
                        >
                          {isDone ? '✓ Done' : 'Mark Done'}
                        </button>
                      )}
                      {isBoss && isAssgn && !isCollegeLibraryItem(item) && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDateId(item.id);
                            setDraftDueDate(item.dueDate || dueIso || '');
                          }}
                          className="px-3 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-[11.5px] font-medium text-amber-200 cursor-pointer transition"
                        >
                          {dueIso ? 'Edit Date' : 'Set Date'}
                        </button>
                      )}
                      {onAskAi && (
                        <button
                          type="button"
                          onClick={() => onAskAi(`Explain "${item.title}" in simple Hinglish`)}
                          className="px-3 py-1.5 rounded-full bg-sky-500/12 hover:bg-sky-500/20 border border-sky-400/25 text-[12px] font-medium text-sky-200 cursor-pointer active:scale-95 transition inline-flex items-center gap-1"
                        >
                          <IconSparkles className="w-3.5 h-3.5" />
                          <span>Ask AI</span>
                        </button>
                      )}
                      {isBoss && onDelete && (
                        <button
                          type="button"
                          onClick={() => {
                            const ok =
                              typeof window === 'undefined'
                                ? true
                                : window.confirm(
                                    `Delete "${item.title}" everywhere for all students?`
                                  );
                            if (ok) onDelete(item.id);
                          }}
                          className="ml-auto px-2.5 py-1.5 rounded-full text-[11px] font-medium text-rose-300 hover:bg-rose-500/15 border border-rose-400/25 cursor-pointer transition"
                        >
                          Delete Everywhere
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="modern-glass rounded-2xl p-6 text-center space-y-2">
                <div className="text-sm font-semibold text-white">
                  {searchResult?.missingRefs?.length
                    ? `${searchResult.missingRefs.map((r) => formatResourceRefLabel(r)).join(', ')} is not uploaded yet`
                    : 'No files in this folder yet'}
                </div>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  {searchResult?.missingRefs?.length
                    ? 'We never show unrelated files under the wrong number. Check another folder or ask AI to explain the topic.'
                    : 'Uploaded notes, experiments, and sheets matching this folder will automatically appear here in neat numeric order.'}
                </p>
                {onAskAi && trimmedQuery && (
                  <button
                    type="button"
                    onClick={() => onAskAi(`Explain ${trimmedQuery}`)}
                    className="mt-2 px-4 py-1.5 rounded-full bg-white text-slate-950 text-xs font-semibold cursor-pointer active:scale-95 transition"
                  >
                    Ask AI to explain &ldquo;{trimmedQuery}&rdquo;
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
