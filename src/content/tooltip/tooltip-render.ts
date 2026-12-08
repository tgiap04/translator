// Render TooltipState vao DOM da dung san boi tooltip-view.ts.
// Chi dung textContent — xem canh bao XSS o dau tooltip-view.ts.

import type { SaveState, TooltipState } from '../../shared/translate-contract.ts';
import { STRINGS } from './tooltip-strings.ts';
import type { TooltipElements } from './tooltip-view.ts';
import { icon, setIconLabel } from '../../shared/svg-icons.ts';

const SOURCE_TRUNCATE_LEN = 120;

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

function setActionsVisible(els: TooltipElements, visible: boolean): void {
  els.swapBtn.hidden = !visible;
}

function setCopyVisible(els: TooltipElements, visible: boolean): void {
  els.copyBtn.hidden = !visible;
  if (visible) setIconLabel(els.copyBtn, 'copy', STRINGS.copyLabel);
}

function renderBody(els: TooltipElements, state: TooltipState): void {
  els.bodyEl.classList.remove('error');
  els.bodyEl.replaceChildren();

  switch (state.kind) {
    case 'PENDING': {
      const row = document.createElement('span');
      row.className = 'pending-row';
      const spinner = document.createElement('span');
      spinner.className = 'spinner';
      spinner.setAttribute('aria-hidden', 'true');
      row.append(spinner, document.createTextNode(STRINGS.pendingBody));
      els.bodyEl.appendChild(row);
      setActionsVisible(els, true);
      setCopyVisible(els, false);
      break;
    }
    case 'OK': {
      els.bodyEl.textContent = state.translated;
      setActionsVisible(els, true);
      setCopyVisible(els, true);
      break;
    }
    case 'ERROR': {
      els.bodyEl.classList.add('error');
      els.bodyEl.textContent = state.message || STRINGS.errorFallback;
      if (state.action) {
        const hint = document.createElement('span');
        hint.className = 'hint';
        hint.textContent = state.action;
        els.bodyEl.appendChild(hint);
      }
      setActionsVisible(els, true);
      setCopyVisible(els, false);
      break;
    }
    case 'TOO_LONG': {
      els.bodyEl.textContent = STRINGS.tooLongBody(state.length, state.max);
      setActionsVisible(els, false);
      setCopyVisible(els, false);
      break;
    }
    case 'NO_SELECTION': {
      els.bodyEl.textContent = STRINGS.noSelectionBody;
      setActionsVisible(els, false);
      setCopyVisible(els, false);
      break;
    }
  }
}

/** ★ chi hien khi da co ban dich (OK) va lop tren cho phep (chieu en->vi). */
export function renderSave(els: TooltipElements, state: TooltipState, save: SaveState): void {
  const btn = els.saveBtn;
  btn.hidden = state.kind !== 'OK' || save === 'hidden';
  const saved = save === 'saved';
  btn.replaceChildren(icon('star', 16, saved));
  btn.setAttribute('aria-pressed', String(saved));
  btn.setAttribute('aria-label', saved ? STRINGS.unsaveAriaLabel : STRINGS.saveAriaLabel);
  btn.title = btn.getAttribute('aria-label') ?? '';
}

export function renderState(
  els: TooltipElements,
  state: TooltipState,
  meta: { source: string; target: string; sourceText: string },
): void {
  els.pairLabel.textContent = `${meta.source.toUpperCase()} → ${meta.target.toUpperCase()}`;
  els.sourceEl.textContent = truncate(meta.sourceText, SOURCE_TRUNCATE_LEN);
  renderBody(els, state);
}
