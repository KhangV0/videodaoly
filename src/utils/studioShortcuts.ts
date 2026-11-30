export type PreviewShortcutAction =
  | 'toggle-play'
  | 'prev-scene'
  | 'next-scene'
  | 'restart';

export interface ShortcutTargetLike {
  tagName?: string;
  isContentEditable?: boolean;
  getAttribute?: (name: string) => string | null;
}

export interface ShortcutKeyEventLike {
  code?: string;
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  target?: unknown;
}

const INTERACTIVE_TAGS = new Set([
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'BUTTON',
  'A',
]);

export function shouldIgnoreStudioShortcut(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as ShortcutTargetLike;
  if (el.isContentEditable) return true;
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  if (INTERACTIVE_TAGS.has(tag)) return true;
  const role = typeof el.getAttribute === 'function' ? el.getAttribute('role') : null;
  if (role === 'button' || role === 'slider' || role === 'textbox' || role === 'combobox') {
    return true;
  }
  return false;
}

export type GlobalUndoRedoAction = 'undo' | 'redo';

export function resolveGlobalUndoRedoAction(
  ev: ShortcutKeyEventLike
): GlobalUndoRedoAction | null {
  const hasPrimaryMod = Boolean(ev.ctrlKey) !== Boolean(ev.metaKey);
  if (!hasPrimaryMod || ev.altKey) return null;

  const lower = (ev.key || '').toLowerCase();
  if (lower === 'z') {
    return ev.shiftKey ? 'redo' : 'undo';
  }
  if (lower === 'y' && !ev.shiftKey) {
    return 'redo';
  }
  return null;
}

export function resolvePreviewShortcutAction(
  ev: ShortcutKeyEventLike
): PreviewShortcutAction | null {
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return null;
  if (shouldIgnoreStudioShortcut(ev.target)) return null;

  const code = ev.code || '';
  const key = ev.key;

  if (code === 'Space' || key === ' ' || key === 'k' || key === 'K') {
    return 'toggle-play';
  }
  if (key === 'ArrowLeft' || key === 'j' || key === 'J') {
    return 'prev-scene';
  }
  if (key === 'ArrowRight' || key === 'l' || key === 'L') {
    return 'next-scene';
  }
  if (key === 'Home' || key === 'r' || key === 'R') {
    return 'restart';
  }
  return null;
}
