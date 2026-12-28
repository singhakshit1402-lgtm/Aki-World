'use client';

import React, { useState, useRef, useEffect } from 'react';
import type { TileUploadItem } from '@/app/api/upload/route';
import { UPLOAD_FOLDER_DEFS, getUploadFolderMeta, resolveUploadFolder } from '@/lib/academicLive';
import { compressUploadedFileAggressively } from '@/lib/fileCompressor';

interface ShinigamiUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTileId?: string;
  userEmail?: string;
  onUploadSuccess: (
    item: TileUploadItem,
    allUploads: TileUploadItem[],
    meta?: { revision?: number; persistentStorage?: boolean; storageProvider?: string }
  ) => void;
}

const QUICK_TOPIC_TAGS = [
  'Physics',
  'Maths',
  'C++',
  'AI',
  'BEE',
  'EVS',
  'Notes',
  'MT-1',
  'MT-2',
  'Syllabus',
  'Schedule',
  'Assignment',
  'Notice',
];

const TILE_OPTIONS = [
  { id: 'home', label: '🏠 Home / Overview', icon: '🏠' },
  { id: 'papers', label: '📄 Solved Papers & Notes', icon: '📄' },
  { id: 'assignments', label: '📝 Assignment Tracker', icon: '📝' },
  { id: 'timetable', label: '⏰ Time Table', icon: '⏰' },
  { id: 'bunk_sgpa', label: '🛡️ Bunk Master Pro', icon: '🛡️' },
  { id: 'faculty', label: '👩‍🏫 Faculty Dossiers', icon: '👩‍🏫' },
  { id: 'playlists', label: '🎧 Mood Playlists', icon: '🎧' },
  { id: 'canteen', label: '🍔 Canteen Menus', icon: '🍔' },
  { id: 'placement', label: '🎯 Placement Reality', icon: '🎯' },
  { id: 'marketplace', label: '🛒 P2P Marketplace', icon: '🛒' },
  { id: 'cabin', label: '🧭 Cabin Navigator', icon: '🧭' },
  { id: 'personal_cards', label: '🎴 Student Soul Cards', icon: '🎴' },
  { id: 'all', label: '🌟 All Tiles (Universal)', icon: '🌟' },
];

function normalizeTileId(raw?: string): string {
  if (!raw) return 'home';
  if (raw === 'card_studio') return 'personal_cards';
  return raw;
}

async function optimizeImageFileIfNeeded(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml' || file.size <= 160 * 1024) {
    return file;
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (!blob || blob.size >= file.size) {
              resolve(file);
            } else {
              const cleanName = file.name.replace(/\.[^/.]+$/, '') + '.jpg';
              resolve(new File([blob], cleanName, { type: 'image/jpeg' }));
            }
          },
          'image/jpeg',
          0.8
        );
      } catch {
        URL.revokeObjectURL(url);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function ShinigamiUploadModal({
  isOpen,
  onClose,
  initialTileId = 'home',
  userEmail,
  onUploadSuccess,
}: ShinigamiUploadModalProps) {
  const [selectedTile, setSelectedTile] = useState<string>(() => normalizeTileId(initialTileId));
  const [selectedFolder, setSelectedFolder] = useState<string>('auto');
  const [targetSection, setTargetSection] = useState<
    'CSE-2' | 'CSE-8' | 'CSE-12' | 'CSE-4' | 'CSE-7' | 'CSE-11' | 'AIML-3' | 'both'
  >('both');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [keywords, setKeywords] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [badge, setBadge] = useState<string>('Notes');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [compressionNote, setCompressionNote] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const normalized = normalizeTileId(initialTileId);
      setSelectedTile(normalized);
      setSelectedFolder('auto');
      setErrorMsg('');
      if (normalized === 'assignments') setBadge('Assignment');
      else if (normalized === 'timetable') setBadge('Schedule');
      else setBadge('Notes');
    }
  }, [isOpen, initialTileId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleQuickTag = (tag: string) => {
    const existing = keywords
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const hasTag = existing.some((t) => t.toLowerCase() === tag.toLowerCase());
    const next = hasTag
      ? existing.filter((t) => t.toLowerCase() !== tag.toLowerCase())
      : [...existing, tag];
    setKeywords(next.join(', '));
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getMiniIcon = (name: string, type: string) => {
    const ext = name.toLowerCase();
    if (type.startsWith('image/') || ext.endsWith('.png') || ext.endsWith('.jpg') || ext.endsWith('.jpeg')) return '🖼️';
    if (ext.endsWith('.pdf') || type === 'application/pdf') return '📕';
    if (ext.endsWith('.zip') || ext.endsWith('.rar') || ext.endsWith('.7z')) return '📦';
    if (ext.endsWith('.py') || ext.endsWith('.cpp') || ext.endsWith('.ts') || ext.endsWith('.js')) return '💻';
    return '📄';
  };

  const totalBytes = selectedFiles.reduce((acc, f) => acc + f.size, 0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const incoming = Array.from(e.target.files);
      setSelectedFiles((prev) => {
        // Filter out duplicate files by name and size
        const existingKeys = new Set(prev.map((f) => `${f.name}_${f.size}`));
        const newOnes = incoming.filter((f) => !existingKeys.has(`${f.name}_${f.size}`));
        return [...prev, ...newOnes];
      });

      if (!title && incoming.length === 1 && selectedFiles.length === 0) {
        const baseName = incoming[0].name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
        setTitle(baseName.charAt(0).toUpperCase() + baseName.slice(1));
      }
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearAllFiles = () => {
    setSelectedFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setErrorMsg('Kripya pehle kam se kam ek file select karein!');
      return;
    }

    setIsUploading(true);
    setErrorMsg('');

    try {
      const origTotal = selectedFiles.reduce((acc, f) => acc + f.size, 0);
      setCompressionNote('Compressing files heavily to save storage limits...');
      const preparedFiles = await Promise.all(selectedFiles.map(compressUploadedFileAggressively));
      const newTotal = preparedFiles.reduce((acc, f) => acc + f.size, 0);
      if (newTotal < origTotal * 0.96) {
        const pct = Math.round((1 - newTotal / Math.max(1, origTotal)) * 100);
        setCompressionNote(`Shrunk ${formatSize(origTotal)} → ${formatSize(newTotal)} (-${pct}%) • Uploading...`);
      } else {
        setCompressionNote(`Uploading ${formatSize(newTotal)}...`);
      }
      const oversized = preparedFiles.find((f) => f.size > 4.2 * 1024 * 1024);
      if (oversized) {
        setErrorMsg(`"${oversized.name}" is ${formatSize(oversized.size)} — maximum 4.2 MB per file is supported.`);
        setIsUploading(false);
        return;
      }

      const preparedTotal = preparedFiles.reduce((acc, f) => acc + f.size, 0);
      // Upload in batch if <= 3.5 MB total, or file-by-file automatically so multi-file uploads never hit 413!
      const batches: File[][] =
        preparedTotal <= 3.5 * 1024 * 1024 ? [preparedFiles] : preparedFiles.map((f) => [f]);

      let latestItem: TileUploadItem | null = null;
      let latestUploads: TileUploadItem[] = [];
      let latestRev: number | undefined;
      let latestPersistent: boolean | undefined;
      let latestStorageProvider: string | undefined;

      for (let b = 0; b < batches.length; b++) {
        const batch = batches[b];
        const formData = new FormData();
        batch.forEach((file) => {
          formData.append('files', file);
        });
        const batchTitle =
          title.trim() && batches.length > 1
            ? `${title.trim()} (${b + 1}/${batches.length})`
            : title.trim();
        formData.append('tile', selectedTile);
        formData.append('folder', selectedFolder);
        formData.append('targetSection', targetSection);
        formData.append('title', batchTitle);
        formData.append('description', description.trim());
        formData.append('keywords', keywords.trim());
        formData.append('badge', badge.trim());
        if (dueDate.trim()) formData.append('dueDate', dueDate.trim());
        formData.append('uploader', 'Supreme Boss ikA (Shinigami)');
        if (userEmail) formData.append('uploaderEmail', userEmail);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const rawText = await res.text();
        let data: {
          success?: boolean;
          error?: string;
          revision?: number;
          persistentStorage?: boolean;
          storageProvider?: string;
          item?: TileUploadItem;
          items?: TileUploadItem[];
          uploads?: TileUploadItem[];
        } = {};
        try {
          data = JSON.parse(rawText);
        } catch {
          throw new Error(res.status === 413 ? 'File exceeds 4.5 MB upload limit. Try a smaller file.' : `Upload error (${res.status})`);
        }
        if (!res.ok || !data.success) {
          throw new Error(data.error || `Upload failed (${res.status}). Kripya dobara try karein.`);
        }
        latestItem = data.items?.[0] || data.item || latestItem;
        if (Array.isArray(data.uploads)) {
          latestUploads = data.uploads;
        }
        if (typeof data.revision === 'number') latestRev = data.revision;
        if (typeof data.persistentStorage === 'boolean') latestPersistent = data.persistentStorage;
        if (typeof data.storageProvider === 'string') latestStorageProvider = data.storageProvider;
      }

      if (latestItem) {
        onUploadSuccess(latestItem, latestUploads, {
          revision: latestRev,
          persistentStorage: latestPersistent,
          storageProvider: latestStorageProvider,
        });
        setSelectedFiles([]);
        setTitle('');
        setDescription('');
        setKeywords('');
        setDueDate('');
        setCompressionNote('');
        setSelectedFolder('auto');
        if (fileInputRef.current) fileInputRef.current.value = '';
        onClose();
      } else {
        setErrorMsg('Upload response empty. Kripya dobara try karein.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload connection error';
      setErrorMsg(msg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9995] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-text">
      <div className="w-full max-w-lg rounded-3xl bg-zinc-950 border-2 border-red-600/80 shadow-[0_0_80px_rgba(220,38,38,0.7)] overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-red-950/80 via-black to-amber-950/60 border-b border-red-500/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/50 flex items-center justify-center text-xl">
              ⛩️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white uppercase tracking-wider">
                  Shinigami Multi-File Uploader
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-red-600 text-[9px] font-mono font-bold text-white">
                  MULTI 📚
                </span>
              </div>
              <p className="text-[11px] text-red-300 font-mono">
                Upload multiple images, docs, pdfs &amp; files simultaneously
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-red-600 text-gray-300 hover:text-white text-xs font-bold cursor-pointer transition flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* 1. Target Tile Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
              1. Choose Target Tile (Kahan upload karna hai?):
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TILE_OPTIONS.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setSelectedTile(t.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium text-left border transition cursor-pointer flex items-center gap-2 ${
                    selectedTile === t.id
                      ? 'bg-red-600 text-white border-red-400 font-bold shadow-md'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{t.icon}</span>
                  <span className="truncate">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Target Audience / Section Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
              2. Target Section (Kaunse Section ke liye hai?):
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'both', label: 'All CSE / B.Tech', icon: '🌟', cls: 'bg-amber-600 text-white border-amber-400' },
                  { id: 'CSE-2', label: 'CSE-2', icon: '🔵', cls: 'bg-blue-600 text-white border-blue-400' },
                  { id: 'CSE-8', label: 'CSE-8', icon: '🟣', cls: 'bg-purple-600 text-white border-purple-400' },
                  { id: 'CSE-12', label: 'CSE-12', icon: '🟢', cls: 'bg-emerald-600 text-white border-emerald-400' },
                  { id: 'CSE-4', label: 'CSE-4', icon: '💠', cls: 'bg-cyan-600 text-white border-cyan-400' },
                  { id: 'CSE-7', label: 'CSE-7', icon: '🔷', cls: 'bg-indigo-600 text-white border-indigo-400' },
                  { id: 'CSE-11', label: 'CSE-11', icon: '🟠', cls: 'bg-orange-600 text-white border-orange-400' },
                  { id: 'AIML-3', label: 'AIML-3', icon: '🤖', cls: 'bg-pink-600 text-white border-pink-400' },
                ] as const
              ).map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setTargetSection(sec.id)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    targetSection === sec.id
                      ? `${sec.cls} shadow-md`
                      : 'bg-white/5 text-gray-400 border-white/10 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{sec.icon}</span>
                  <span>{sec.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Multi-File Picker Dropzone */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                3. Select Files (Multiple Files Supported 📚):
              </label>
              {selectedFiles.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllFiles}
                  className="text-[10px] text-red-400 hover:text-red-300 font-bold underline cursor-pointer"
                >
                  Clear All ({selectedFiles.length})
                </button>
              )}
            </div>

            <div className="relative border-2 border-dashed border-red-500/40 hover:border-red-400 rounded-2xl p-5 text-center bg-black/40 hover:bg-black/60 transition cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="space-y-1 pointer-events-none">
                <span className="text-3xl block">📤</span>
                <p className="text-xs font-bold text-white">
                  {selectedFiles.length > 0
                    ? `＋ Add More Files (Selected: ${selectedFiles.length} Files • ${formatSize(totalBytes)})`
                    : 'Click ya Drag & Drop karke multiple files chuno'}
                </p>
                <p className="text-[10px] text-gray-400">
                  Select 1, 5, 10 or more files at once (PNG, JPG, PDF, DOCX, TXT, PY, ZIP)
                </p>
              </div>
            </div>

            {/* List of Selected Files */}
            {selectedFiles.length > 0 && (
              <div className="p-3 rounded-2xl bg-black/60 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 px-1">
                  <span className="text-amber-400 font-bold">
                    📂 {selectedFiles.length} {selectedFiles.length === 1 ? 'File' : 'Files'} Queue:
                  </span>
                  <span>Total: {formatSize(totalBytes)}</span>
                </div>

                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={`${file.name}_${idx}`}
                      className="flex items-center justify-between p-2 rounded-xl bg-white/[0.03] border border-white/5 text-xs text-white"
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className="text-base shrink-0">{getMiniIcon(file.name, file.type)}</span>
                        <div className="truncate">
                          <span className="font-mono text-[11px] font-bold block truncate max-w-[240px]">
                            {file.name}
                          </span>
                          <span className="text-[9px] text-gray-400 font-mono">
                            {formatSize(file.size)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        title="Remove file"
                        className="w-5 h-5 rounded-lg bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white text-[10px] font-black cursor-pointer transition flex items-center justify-center shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4. Title & Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                {selectedFiles.length > 1 ? '4. Base Title (Optional):' : '4. Title / Display Name:'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  selectedFiles.length > 1
                    ? 'e.g. Maths Unit 3 Notes (files will be numbered)...'
                    : 'e.g. Maths Unit 3 Notes, Event Schedule...'
                }
                className="w-full bg-black/60 border border-white/15 focus:border-red-500 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
              />
              {selectedFiles.length > 1 && (
                <p className="text-[9px] text-gray-400 font-mono">
                  * Agar title blank chhodoge toh har file ka apna original filename use hoga.
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                Badge / Tag:
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-black/60 border border-white/15 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
              >
                <option value="Assignment">Assignment 📝</option>
                <option value="Notes">Notes 📚</option>
                <option value="Notice">Notice 📢</option>
                <option value="Schedule">Schedule ⏰</option>
                <option value="Exam">Exam 📝</option>
                <option value="Official">Official 🏛️</option>
                <option value="Media">Media 🖼️</option>
                <option value="VIP">VIP 👑</option>
              </select>
              {(badge === 'Assignment' || /\b(assignment|assignments|assgn|asgn|homework|lab\s*sheet|tutorial\s*sheet)\b/i.test(title)) && (
                <p className="text-[10px] text-amber-300 font-medium pt-0.5">
                  📝 Auto-shown inside Assignment Tracker tile too!
                </p>
              )}
            </div>
          </div>

          {/* 4B. Content Folder Organization */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                Folder Organization (Content ke hisaab se Folder):
              </label>
              <span className="text-[10px] font-mono text-emerald-300">
                🤖 Gemini also inspects PDF/image content
              </span>
            </div>
            <select
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              data-testid="upload-folder-select"
              className="w-full bg-black/60 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 py-2 text-xs text-white outline-none cursor-pointer"
            >
              <option value="auto">✨ Auto-Organize by Content (Recommended)</option>
              {UPLOAD_FOLDER_DEFS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.icon} {f.label}
                </option>
              ))}
            </select>
            {(() => {
              const effectiveMeta =
                selectedFolder === 'auto'
                  ? getUploadFolderMeta(
                      resolveUploadFolder({
                        tile: selectedTile,
                        badge,
                        title: title.trim() || selectedFiles[0]?.name || '',
                        description,
                        fileName: selectedFiles[0]?.name || '',
                        keywords: keywords
                          .split(',')
                          .map((k) => k.trim())
                          .filter(Boolean),
                      })
                    )
                  : getUploadFolderMeta(selectedFolder);
              return (
                <p className="text-[10px] text-emerald-200/90 font-medium">
                  📁 {selectedFolder === 'auto' ? 'Auto Folder Preview' : 'Selected Folder'}:{' '}
                  <span className="font-bold text-emerald-100">
                    {effectiveMeta.icon} {effectiveMeta.label}
                  </span>
                </p>
              );
            })()}
          </div>

          {/* 5. Description & AI Search Keywords */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
              5. Short Description / AI Context (Optional):
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Students & AI search ke liye short summary ya important topics likho..."
              className="w-full bg-black/60 border border-white/15 focus:border-red-500 rounded-xl px-3.5 py-2 text-xs text-white outline-none resize-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                6. AI Search Keywords &amp; Quick Subject Tags:
              </label>
              <span className="text-[10px] font-mono text-amber-300/90">
                🤖 Gemini + Search finds files using these!
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOPIC_TAGS.map((tag) => {
                const isSelected = keywords
                  .split(',')
                  .map((t) => t.trim().toLowerCase())
                  .includes(tag.toLowerCase());
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleQuickTag(tag)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition cursor-pointer border ${
                      isSelected
                        ? 'bg-red-600/80 border-red-400 text-white shadow-sm'
                        : 'bg-white/[0.06] hover:bg-white/[0.14] border-white/15 text-slate-300'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {tag}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="Custom keywords (comma separated, e.g. Kirchhoff, Laplace, Unit 3)..."
              className="w-full bg-black/60 border border-white/15 focus:border-red-500 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>

          {/* 7. Optional Submission Due Date (for Assignments / Lab Sheets) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                7. Submission Due Date (Optional — Assignments Reminder):
              </label>
              {dueDate && (
                <button
                  type="button"
                  onClick={() => setDueDate('')}
                  className="text-[10px] text-rose-300 hover:text-rose-200 cursor-pointer underline"
                >
                  Clear Date
                </button>
              )}
            </div>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-black/60 border border-white/15 focus:border-amber-400 rounded-xl px-3.5 py-2 text-xs text-white outline-none [color-scheme:dark]"
            />
            <p className="text-[10px] text-slate-400">
              Date blank chhodoge toh portal file text se auto-detect karega, ya baad mein card pe &ldquo;Set Date&rdquo; se dal dena.
            </p>
          </div>

          {compressionNote && (
            <div className="px-3 py-2 rounded-xl bg-emerald-950/50 border border-emerald-400/35 text-[11px] font-mono text-emerald-200">
              🗜️ {compressionNote}
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200">
              ❌ {errorMsg}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isUploading || selectedFiles.length === 0}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-amber-600 hover:from-red-600 hover:to-amber-500 disabled:opacity-50 text-white text-xs font-black uppercase tracking-wider shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Uploading {selectedFiles.length} File{selectedFiles.length > 1 ? 's' : ''}...</span>
              </>
            ) : (
              <>
                <span>⚡</span>
                <span>
                  Upload {selectedFiles.length > 0 ? `${selectedFiles.length} ` : ''}File{selectedFiles.length > 1 ? 's' : ''} to {TILE_OPTIONS.find((t) => t.id === selectedTile)?.label || 'Tile'}
                </span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
