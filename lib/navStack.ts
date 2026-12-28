'use client';

import { useEffect, useRef } from 'react';

export type NavLayerKind = 'window' | 'subview' | 'overlay' | 'drawer';

export interface NavLayerEntry {
  id: string;
  kind: NavLayerKind;
  onDismiss: () => void;
  detached?: boolean;
}

const stack: NavLayerEntry[] = [];
let initialized = false;
let currentPos = 0;
let pendingPopId: string | null = null;
let pendingFallbackTimer: number | null = null;
let ignoringPopTargetPos: number | null = null;

function readHistoryStateObj(): Record<string, unknown> {
  if (typeof window === 'undefined') return {};
  const st = window.history.state;
  return st && typeof st === 'object' ? { ...(st as Record<string, unknown>) } : {};
}

function clearPendingTimers() {
  pendingPopId = null;
  if (pendingFallbackTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingFallbackTimer);
    pendingFallbackTimer = null;
  }
}

function trimDetachedTop() {
  // Never blindly call history.back(); detached entries are replaced on next push
  // or skipped cleanly during popstate.
}

function handleGlobalPopState(e: PopStateEvent) {
  clearPendingTimers();

  const rawState = e.state && typeof e.state === 'object' ? (e.state as Record<string, unknown>) : null;
  const hasExplicitPos = Boolean(
    rawState && typeof rawState.ikaPos === 'number' && Number.isFinite(rawState.ikaPos)
  );
  if (hasExplicitPos) {
    currentPos = Math.max(0, Math.floor(rawState!.ikaPos as number));
  } else {
    currentPos = Math.max(0, currentPos - 1);
  }

  const hasExplicitDepth = Boolean(
    rawState && typeof rawState.ikaDepth === 'number' && Number.isFinite(rawState.ikaDepth)
  );
  const targetDepth = hasExplicitDepth
    ? Math.max(0, Math.floor(rawState!.ikaDepth as number))
    : Math.max(0, stack.length - 1);

  if (ignoringPopTargetPos !== null) {
    const capDepth = ignoringPopTargetPos;
    ignoringPopTargetPos = null;
    while (stack.length > Math.min(targetDepth, capDepth)) {
      stack.pop();
    }
    return;
  }

  if (stack.length === 0) {
    return;
  }

  // If browser state lost ikaDepth for any reason, peel strictly ONE real layer
  // so an unexpected null state never collapses multiple views at once.
  const toPop = hasExplicitDepth ? Math.max(0, stack.length - targetDepth) : 1;
  if (toPop === 0) {
    return;
  }

  let dismissedReal = 0;
  for (let i = 0; i < toPop && stack.length > 0; i++) {
    const entry = stack.pop()!;
    if (!entry.detached) {
      dismissedReal += 1;
      try {
        entry.onDismiss();
      } catch {}
    }
  }

  // If we only popped detached ghost slot(s), peel one more real layer so Back feels responsive.
  if (dismissedReal === 0 && stack.length > 0) {
    const realEntry = stack.pop()!;
    if (!realEntry.detached) {
      try {
        realEntry.onDismiss();
      } catch {}
    }
  }
}

export function ensureNavStack(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;
  currentPos = 0;
  try {
    const prev = readHistoryStateObj();
    // Always align fresh JS page boot to depth 0 / pos 0 while preserving Next.js state keys.
    window.history.replaceState(
      {
        ...prev,
        ikaBase: true,
        ikaNav: true,
        ikaDepth: 0,
        ikaPos: 0,
        ikaLayerId: 'win:home',
      },
      ''
    );
  } catch {}
  window.addEventListener('popstate', handleGlobalPopState);
}

/**
 * Replaces the current URL pathname (e.g. stripping ?open=... or ?authMagic=...)
 * without wiping our history depth metadata or Next.js router state keys.
 */
export function replaceUrlPreservingNav(pathname: string): void {
  if (typeof window === 'undefined') return;
  ensureNavStack();
  try {
    const prev = readHistoryStateObj();
    const depth =
      typeof prev.ikaDepth === 'number' && Number.isFinite(prev.ikaDepth)
        ? prev.ikaDepth
        : stack.length;
    const pos =
      typeof prev.ikaPos === 'number' && Number.isFinite(prev.ikaPos)
        ? prev.ikaPos
        : currentPos;
    window.history.replaceState(
      {
        ...prev,
        ikaBase: depth === 0 ? true : prev.ikaBase,
        ikaNav: true,
        ikaDepth: depth,
        ikaPos: pos,
      },
      '',
      pathname
    );
  } catch {}
}

export function getNavStackDepth(): number {
  return stack.length;
}

export function hasNavLayer(id: string): boolean {
  return stack.some((e) => e.id === id && !e.detached);
}

export function pushNavLayer(
  id: string,
  onDismiss: () => void,
  kind: NavLayerKind = 'overlay'
): void {
  if (typeof window === 'undefined') return;
  ensureNavStack();

  // Dedupe: if this exact layer is already on top, just refresh its callback.
  const top = stack[stack.length - 1];
  if (top && top.id === id) {
    top.onDismiss = onDismiss;
    top.kind = kind;
    top.detached = false;
    return;
  }

  // If a detached transient entry sits on top (e.g. Spotlight -> Showcase Ad),
  // reuse that history slot via replaceState so Back never hits a ghost entry.
  if (top && top.detached) {
    top.id = id;
    top.kind = kind;
    top.onDismiss = onDismiss;
    top.detached = false;
    try {
      const prev = readHistoryStateObj();
      window.history.replaceState(
        {
          ...prev,
          ikaNav: true,
          ikaDepth: stack.length,
          ikaPos: currentPos,
          ikaLayerId: id,
        },
        ''
      );
    } catch {}
    return;
  }

  // If the same layer already exists deeper (rare StrictMode/re-open edge), detach old copy.
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].id === id) {
      stack[i].detached = true;
    }
  }

  stack.push({ id, kind, onDismiss, detached: false });
  const nextDepth = stack.length;
  currentPos += 1;
  try {
    const prev = readHistoryStateObj();
    window.history.pushState(
      {
        ...prev,
        ikaBase: false,
        ikaNav: true,
        ikaDepth: nextDepth,
        ikaPos: currentPos,
        ikaLayerId: id,
      },
      ''
    );
  } catch {}
}

/**
 * Mark a layer detached (e.g., component unmounted during a window jump or switched
 * directly to another overlay) without calling history.back().
 */
export function detachNavLayer(id: string): void {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].id === id) {
      stack[i].detached = true;
    }
  }
  trimDetachedTop();
}

/**
 * Push a top-level window navigation transition while keeping Back deterministic.
 * Trailing transient overlays/drawers/subviews (e.g. Sidebar, Spotlight, Papers modal
 * when jumping to Chat) are replaced cleanly so Back never resurrects a dead modal.
 */
export function pushWindowNavLayer(
  nextWindow: string,
  prevWindow: string,
  restoreWindow: (win: string) => void
): void {
  if (typeof window === 'undefined') return;
  ensureNavStack();

  const nextId = `win:${nextWindow}`;
  // Find if nextWindow is already the top real window beneath trailing transient overlays
  let topWinIdx = stack.length - 1;
  while (topWinIdx >= 0 && (stack[topWinIdx].kind !== 'window' || stack[topWinIdx].detached)) {
    topWinIdx -= 1;
  }
  const sameTopWindow = topWinIdx >= 0 && stack[topWinIdx].id === nextId;
  // Drop trailing non-window transient entries before inserting/restoring the window slot
  let replacedAny = false;
  while (stack.length > 0 && (stack[stack.length - 1].kind !== 'window' || stack[stack.length - 1].detached)) {
    const popped = stack.pop()!;
    replacedAny = true;
    if (!popped.detached && sameTopWindow) {
      try { popped.onDismiss(); } catch {}
    }
  }

  const topAfterTrim = stack[stack.length - 1];
  if (topAfterTrim && topAfterTrim.id === nextId) {
    if (prevWindow !== nextWindow) {
      topAfterTrim.onDismiss = () => restoreWindow(prevWindow);
    }
    // Keep browser history aligned by stepping back across replaced transient entries
    if (replacedAny) {
      const prev = readHistoryStateObj();
      const browserPos =
        typeof prev.ikaPos === 'number' && Number.isFinite(prev.ikaPos)
          ? prev.ikaPos
          : currentPos;
      const stepsBack = Math.max(0, browserPos - stack.length);
      if (stepsBack > 0) {
        ignoringPopTargetPos = stack.length;
        try {
          window.history.go(-stepsBack);
        } catch {
          ignoringPopTargetPos = null;
        }
      } else {
        try {
          window.history.replaceState(
            {
              ...prev,
              ikaBase: false,
              ikaNav: true,
              ikaDepth: stack.length,
              ikaPos: currentPos,
              ikaLayerId: nextId,
            },
            ''
          );
        } catch {}
      }
    }
    return;
  }

  // Cap deep tab-hopping stacks at 10 windows so history stays snappy
  if (stack.length >= 10) {
    stack[stack.length - 1] = {
      id: nextId,
      kind: 'window',
      onDismiss: () => restoreWindow(prevWindow),
      detached: false,
    };
    try {
      const prev = readHistoryStateObj();
      window.history.replaceState(
        {
          ...prev,
          ikaBase: false,
          ikaNav: true,
          ikaDepth: stack.length,
          ikaPos: currentPos,
          ikaLayerId: nextId,
        },
        ''
      );
    } catch {}
    return;
  }

  stack.push({
    id: nextId,
    kind: 'window',
    onDismiss: () => restoreWindow(prevWindow),
    detached: false,
  });

  const depth = stack.length;
  try {
    const prev = readHistoryStateObj();
    if (replacedAny) {
      // Reuse the slot vacated by the closed transient overlay/drawer (ikaPos unchanged)
      window.history.replaceState(
        {
          ...prev,
          ikaBase: false,
          ikaNav: true,
          ikaDepth: depth,
          ikaPos: currentPos,
          ikaLayerId: nextId,
        },
        ''
      );
    } else {
      currentPos += 1;
      window.history.pushState(
        {
          ...prev,
          ikaBase: false,
          ikaNav: true,
          ikaDepth: depth,
          ikaPos: currentPos,
          ikaLayerId: nextId,
        },
        ''
      );
    }
  } catch {}
}

/**
 * Unwind explicitly back to Home (e.g., clicking Home tab in bottom dock or header logo).
 * Keeps browser history cleanly aligned at depth 0 / pos 0 without exiting the website.
 */
export function unwindNavToHome(onSetHome: () => void): void {
  onSetHome();
  if (typeof window === 'undefined') return;
  ensureNavStack();

  const rawState = readHistoryStateObj();
  const browserPos =
    typeof rawState.ikaPos === 'number' && Number.isFinite(rawState.ikaPos)
      ? Math.max(0, Math.floor(rawState.ikaPos))
      : currentPos;

  if (stack.length === 0 && browserPos === 0) return;

  // Clear local stack immediately so rapid follow-up taps see clean Home state.
  stack.length = 0;
  clearPendingTimers();

  if (browserPos > 0) {
    ignoringPopTargetPos = 0;
    try {
      window.history.go(-browserPos);
    } catch {
      ignoringPopTargetPos = null;
    }
  }
}

/**
 * Programmatically close a specific UI layer (`X`, backdrop click, Escape, ← Back).
 * If it is the topmost layer, calls `history.back()` so UI + browser stack stay synced.
 * Double-taps are safely ignored until `popstate` settles.
 */
export function closeNavLayer(id: string, fallbackDismiss?: () => void): void {
  if (typeof window === 'undefined') {
    fallbackDismiss?.();
    return;
  }
  ensureNavStack();

  const idx = stack.findIndex((e) => e.id === id && !e.detached);
  if (idx === -1) {
    fallbackDismiss?.();
    return;
  }

  // Top real layer? Pop real history entry so browser & app stay 100% synced!
  let topRealIdx = stack.length - 1;
  while (topRealIdx >= 0 && stack[topRealIdx].detached) {
    topRealIdx -= 1;
  }

  if (idx === topRealIdx) {
    if (pendingPopId === id) return; // guard against rapid double-tap on X
    pendingPopId = id;
    const expectedLen = topRealIdx;
    const expectedId = id;
    window.history.back();

    pendingFallbackTimer = window.setTimeout(() => {
      pendingFallbackTimer = null;
      if (pendingPopId !== expectedId) return;
      pendingPopId = null;
      // Fallback ONLY if browser suppressed/ignored history.back()
      if (stack.length > expectedLen) {
        const popped = stack.pop();
        if (popped && !popped.detached) {
          try {
            (fallbackDismiss || popped.onDismiss)();
          } catch {}
        }
      }
    }, 220);
    return;
  }

  // Closing a layer buried under another layer: mark detached & dismiss locally without popping top!
  stack[idx].detached = true;
  try {
    (fallbackDismiss || stack[idx].onDismiss)();
  } catch {}
}

/**
 * Universal single-step back action for mobile top `<`, ← Hub buttons, edge-swipe, etc.
 * Peels exactly ONE layer off the stack; returns true if a layer was popped.
 */
export function stepBackNav(fallbackIfEmpty?: () => void): boolean {
  if (typeof window === 'undefined') {
    fallbackIfEmpty?.();
    return false;
  }
  ensureNavStack();

  let topRealIdx = stack.length - 1;
  while (topRealIdx >= 0 && stack[topRealIdx].detached) {
    topRealIdx -= 1;
  }

  if (topRealIdx < 0) {
    fallbackIfEmpty?.();
    return false;
  }

  const topId = stack[topRealIdx].id;
  closeNavLayer(topId, stack[topRealIdx].onDismiss);
  return true;
}

/**
 * React hook that binds any modal, drawer, lightbox, or sub-view state to the
 * unified Back/History stack. Safe with React StrictMode and component unmounts.
 */
export function useNavBackLayer(
  active: boolean,
  id: string,
  onDismiss: () => void,
  kind: NavLayerKind = 'overlay'
): void {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const pushedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (active) {
      pushedRef.current = true;
      pushNavLayer(id, () => dismissRef.current(), kind);
      return () => {
        // Component unmounted or active flipped false:
        // If it's still registered in stack (external close / unmount), detach silently
        // so Back never hits a dead/ghost callback.
        if (pushedRef.current) {
          pushedRef.current = false;
          detachNavLayer(id);
        }
      };
    }
    if (pushedRef.current) {
      pushedRef.current = false;
      detachNavLayer(id);
    }
  }, [active, id, kind]);
}
