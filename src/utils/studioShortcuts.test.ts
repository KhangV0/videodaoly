import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveGlobalUndoRedoAction,
  resolvePreviewShortcutAction,
  shouldIgnoreStudioShortcut,
} from './studioShortcuts.ts';

test('shouldIgnoreStudioShortcut protects textboxes, selects, buttons, and sliders', () => {
  assert.equal(shouldIgnoreStudioShortcut({ tagName: 'TEXTAREA' }), true);
  assert.equal(shouldIgnoreStudioShortcut({ tagName: 'INPUT' }), true);
  assert.equal(shouldIgnoreStudioShortcut({ tagName: 'SELECT' }), true);
  assert.equal(shouldIgnoreStudioShortcut({ tagName: 'BUTTON' }), true);
  assert.equal(shouldIgnoreStudioShortcut({ isContentEditable: true, tagName: 'DIV' }), true);
  assert.equal(
    shouldIgnoreStudioShortcut({ tagName: 'DIV', getAttribute: (n: string) => (n === 'role' ? 'slider' : null) }),
    true
  );
  assert.equal(shouldIgnoreStudioShortcut({ tagName: 'BODY' }), false);
  assert.equal(shouldIgnoreStudioShortcut({ tagName: 'CANVAS' }), false);
});

test('resolvePreviewShortcutAction maps Space/K, ArrowLeft/J, ArrowRight/L, and R/Home safely', () => {
  const safeTarget = { tagName: 'DIV' };
  assert.equal(resolvePreviewShortcutAction({ key: ' ', code: 'Space', target: safeTarget }), 'toggle-play');
  assert.equal(resolvePreviewShortcutAction({ key: 'k', target: safeTarget }), 'toggle-play');
  assert.equal(resolvePreviewShortcutAction({ key: 'ArrowLeft', target: safeTarget }), 'prev-scene');
  assert.equal(resolvePreviewShortcutAction({ key: 'j', target: safeTarget }), 'prev-scene');
  assert.equal(resolvePreviewShortcutAction({ key: 'ArrowRight', target: safeTarget }), 'next-scene');
  assert.equal(resolvePreviewShortcutAction({ key: 'l', target: safeTarget }), 'next-scene');
  assert.equal(resolvePreviewShortcutAction({ key: 'r', target: safeTarget }), 'restart');
  assert.equal(resolvePreviewShortcutAction({ key: 'Home', target: safeTarget }), 'restart');

  // Modifier keys and form fields should be ignored
  assert.equal(resolvePreviewShortcutAction({ key: 'r', ctrlKey: true, target: safeTarget }), null);
  assert.equal(resolvePreviewShortcutAction({ key: ' ', code: 'Space', target: { tagName: 'TEXTAREA' } }), null);
});

test('resolveGlobalUndoRedoAction maps Ctrl+Z / Cmd+Z / Ctrl+Y / Ctrl+Shift+Z safely', () => {
  assert.equal(resolveGlobalUndoRedoAction({ key: 'z', ctrlKey: true }), 'undo');
  assert.equal(resolveGlobalUndoRedoAction({ key: 'Z', metaKey: true }), 'undo');
  assert.equal(resolveGlobalUndoRedoAction({ key: 'y', ctrlKey: true }), 'redo');
  assert.equal(resolveGlobalUndoRedoAction({ key: 'z', ctrlKey: true, shiftKey: true }), 'redo');
  assert.equal(resolveGlobalUndoRedoAction({ key: 'z', metaKey: true, shiftKey: true }), 'redo');
  assert.equal(resolveGlobalUndoRedoAction({ key: 'z', ctrlKey: true, altKey: true }), null);
  assert.equal(resolveGlobalUndoRedoAction({ key: 'z' }), null);
});
