import type { ViralSettings } from '../types/studio';

export const STUDIO_HISTORY_MAX_ENTRIES = 60;
export const STUDIO_TYPING_COALESCE_MS = 450;

export interface StudioUndoSnapshot {
  scriptText: string;
  settings: ViralSettings;
  sceneOrder: number[];
}

export type StudioHistoryCommitSource = 'typing' | 'discrete';

export interface StudioHistoryState {
  past: StudioUndoSnapshot[];
  present: StudioUndoSnapshot;
  future: StudioUndoSnapshot[];
  lastPushAt: number;
  lastPushSource: StudioHistoryCommitSource;
}

export function cloneStudioUndoSnapshot(snapshot: StudioUndoSnapshot): StudioUndoSnapshot {
  return {
    scriptText: snapshot.scriptText,
    settings: { ...snapshot.settings },
    sceneOrder: [...snapshot.sceneOrder],
  };
}

export function areStudioSnapshotsEqual(
  a: StudioUndoSnapshot,
  b: StudioUndoSnapshot
): boolean {
  if (a === b) return true;
  if (a.scriptText !== b.scriptText) return false;
  if (a.sceneOrder.length !== b.sceneOrder.length) return false;
  for (let i = 0; i < a.sceneOrder.length; i++) {
    if (a.sceneOrder[i] !== b.sceneOrder[i]) return false;
  }

  const keysA = Object.keys(a.settings) as Array<keyof ViralSettings>;
  const keysB = Object.keys(b.settings) as Array<keyof ViralSettings>;
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (a.settings[key] !== b.settings[key]) return false;
  }
  return true;
}

export function createStudioHistoryState(
  initial: StudioUndoSnapshot
): StudioHistoryState {
  return {
    past: [],
    present: cloneStudioUndoSnapshot(initial),
    future: [],
    lastPushAt: 0,
    lastPushSource: 'discrete',
  };
}

export function commitStudioHistory(
  state: StudioHistoryState,
  nextSnapshot: StudioUndoSnapshot,
  options?: {
    source?: StudioHistoryCommitSource;
    now?: number;
    coalesceMs?: number;
  }
): StudioHistoryState {
  const normalizedNext = cloneStudioUndoSnapshot(nextSnapshot);
  if (areStudioSnapshotsEqual(state.present, normalizedNext)) {
    return state;
  }

  const source = options?.source ?? 'discrete';
  const now = options?.now ?? Date.now();
  const coalesceMs = options?.coalesceMs ?? STUDIO_TYPING_COALESCE_MS;

  const shouldCoalesce =
    source === 'typing' &&
    state.lastPushSource === 'typing' &&
    state.past.length > 0 &&
    now - state.lastPushAt <= coalesceMs;

  if (shouldCoalesce) {
    return {
      past: state.past,
      present: normalizedNext,
      future: [],
      lastPushAt: now,
      lastPushSource: 'typing',
    };
  }

  const nextPast = [...state.past, cloneStudioUndoSnapshot(state.present)].slice(
    -STUDIO_HISTORY_MAX_ENTRIES
  );

  return {
    past: nextPast,
    present: normalizedNext,
    future: [],
    lastPushAt: now,
    lastPushSource: source,
  };
}

export function undoStudioHistory(state: StudioHistoryState): {
  state: StudioHistoryState;
  restored: StudioUndoSnapshot | null;
} {
  if (state.past.length === 0) {
    return { state, restored: null };
  }
  const previous = state.past[state.past.length - 1];
  const nextPast = state.past.slice(0, -1);
  const nextFuture = [
    cloneStudioUndoSnapshot(state.present),
    ...state.future,
  ].slice(0, STUDIO_HISTORY_MAX_ENTRIES);

  return {
    state: {
      past: nextPast,
      present: cloneStudioUndoSnapshot(previous),
      future: nextFuture,
      lastPushAt: 0,
      lastPushSource: 'discrete',
    },
    restored: cloneStudioUndoSnapshot(previous),
  };
}

export function redoStudioHistory(state: StudioHistoryState): {
  state: StudioHistoryState;
  restored: StudioUndoSnapshot | null;
} {
  if (state.future.length === 0) {
    return { state, restored: null };
  }
  const [nextPresent, ...nextFuture] = state.future;
  const nextPast = [
    ...state.past,
    cloneStudioUndoSnapshot(state.present),
  ].slice(-STUDIO_HISTORY_MAX_ENTRIES);

  return {
    state: {
      past: nextPast,
      present: cloneStudioUndoSnapshot(nextPresent),
      future: nextFuture,
      lastPushAt: 0,
      lastPushSource: 'discrete',
    },
    restored: cloneStudioUndoSnapshot(nextPresent),
  };
}
