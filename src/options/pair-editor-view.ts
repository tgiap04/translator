// Form sua phim rieng (k) cua mot trong hai chieu co dinh vi<->en.
// Ngon ngu va slot lenh KHONG sua duoc — chi gan them mot to hop phim.
import type { AppConfig, LangPair } from '../shared/config-schema.ts';
import { format, fromCommandShortcut, isForbidden, type HotkeyReject } from '../shared/hotkey-codec.ts';
import { check, type CommandEntry, type ConflictResult } from './hotkey-conflict-validator.ts';
import { HotkeyCaptureWidget } from './hotkey-capture-widget.ts';
import { S } from './options-strings.ts';

export type PairEditorCallbacks = {
  onSave(pair: LangPair): void;
  onCancel(): void;
};

/** Tiem tu hotkey-codec.ts (CONTRACT) vao ham thuan hotkey-conflict-validator.check. */
const CODEC = { isForbidden, fromCommandShortcut };

function conflictMessage(result: Exclude<ConflictResult, { ok: true }>): string {
  switch (result.code) {
    case 'FORBIDDEN':
      return S.errForbidden;
    case 'DUP_PAIR':
      return S.errDupPair(result.pairLabel);
    case 'DUP_COMMAND':
      return S.errDupCommand(result.commandLabel);
  }
}

/** Ve form vao `container` de sua phim rieng cua `editing`. */
export function renderPairEditor(
  container: HTMLElement,
  config: AppConfig,
  commands: readonly CommandEntry[],
  editing: LangPair,
  callbacks: PairEditorCallbacks,
): void {
  container.textContent = '';

  const form = document.createElement('form');
  form.className = 'pair-editor';

  const errorEl = document.createElement('p');
  errorEl.className = 'editor-error';

  let currentHotkey: string | null = editing.k;
  const hotkeyBtn = document.createElement('button');
  hotkeyBtn.type = 'button';
  hotkeyBtn.textContent = currentHotkey ? format(currentHotkey) : S.captureIdle;

  const widget = new HotkeyCaptureWidget({
    onCapture(canonical) {
      const result = check(canonical, config, editing.id, commands, CODEC);
      if (!result.ok) {
        errorEl.textContent = conflictMessage(result);
        hotkeyBtn.textContent = currentHotkey ? format(currentHotkey) : S.captureIdle;
        return;
      }
      currentHotkey = canonical;
      errorEl.textContent = '';
      hotkeyBtn.textContent = format(canonical);
    },
    onReject(reason) {
      errorEl.textContent = rejectMessage(reason);
    },
    onCancel() {
      hotkeyBtn.textContent = currentHotkey ? format(currentHotkey) : S.captureIdle;
    },
  });

  hotkeyBtn.addEventListener('click', () => {
    errorEl.textContent = '';
    hotkeyBtn.textContent = S.captureListening;
    widget.start();
  });

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.textContent = S.saveButton;

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.textContent = S.cancelButton;
  cancelBtn.addEventListener('click', () => {
    widget.stop();
    callbacks.onCancel();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (currentHotkey) {
      const finalCheck = check(currentHotkey, config, editing.id, commands, CODEC);
      if (!finalCheck.ok) {
        errorEl.textContent = conflictMessage(finalCheck);
        return;
      }
    }
    widget.stop();
    // Giu nguyen id/s/t/c — chi doi k.
    callbacks.onSave({ ...editing, k: currentHotkey });
  });

  const note = document.createElement('p');
  note.className = 'editor-note';
  note.textContent = S.editorLockedNote;
  form.appendChild(note);

  const label = document.createElement('label');
  label.textContent = S.pairHotkeyLabel;
  label.appendChild(hotkeyBtn);
  form.append(label, errorEl, saveBtn, cancelBtn);
  container.appendChild(form);
}

function rejectMessage(reason: HotkeyReject): string {
  switch (reason) {
    case 'NO_MODIFIER':
      return S.errNoModifier;
    case 'SHIFT_ONLY':
      return S.errShiftOnly;
    case 'RESERVED':
      return S.errReserved;
    case 'FORBIDDEN':
      return S.errForbidden;
    case 'MODIFIER_ONLY':
      return '';
  }
}
