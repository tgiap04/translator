// Ve man on tap. CHI textContent — w/m den tu trang web bat ky qua ban dich.
import type { Question } from './quiz-builder.ts';
import { R } from './review-strings.ts';
import { byId as $ } from '../shared/dom-by-id.ts';
import { icon } from '../shared/svg-icons.ts';

export function getElements() {
  return {
    progress: $<HTMLElement>('progress'),
    progressBar: $<HTMLElement>('progress-bar'),
    snoozeSelect: $<HTMLSelectElement>('snooze-select'),
    snoozeBtn: $<HTMLButtonElement>('snooze-btn'),
    skipBtn: $<HTMLButtonElement>('skip-btn'),
    boot: $<HTMLElement>('boot'),
    quiz: $<HTMLElement>('quiz'),
    promptLabel: $<HTMLElement>('prompt-label'),
    prompt: $<HTMLElement>('prompt'),
    typeForm: $<HTMLFormElement>('type-form'),
    typeInput: $<HTMLInputElement>('type-input'),
    choices: $<HTMLElement>('choices'),
    feedback: $<HTMLElement>('feedback'),
    masterBtn: $<HTMLButtonElement>('master-btn'),
    nextBtn: $<HTMLButtonElement>('next-btn'),
    summary: $<HTMLElement>('summary'),
    summaryText: $<HTMLElement>('summary-text'),
    closeBtn: $<HTMLButtonElement>('close-btn'),
    toast: $<HTMLElement>('toast'),
    toastText: $<HTMLElement>('toast-text'),
    undoBtn: $<HTMLButtonElement>('undo-btn'),
  };
}

export type ReviewElements = ReturnType<typeof getElements>;

export function fillSnooze(els: ReviewElements, minutes: readonly number[]): void {
  els.snoozeSelect.replaceChildren();
  for (const m of minutes) {
    const opt = document.createElement('option');
    opt.value = String(m);
    opt.textContent = R.snoozeOption(m);
    els.snoozeSelect.appendChild(opt);
  }
}

function buildChoices(els: ReviewElements, q: Extract<Question, { kind: 'choice' }>): void {
  els.choices.replaceChildren();
  q.options.forEach((text, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice';
    btn.dataset.index = String(i);
    const key = document.createElement('kbd');
    key.textContent = String(i + 1);
    const label = document.createElement('span');
    label.textContent = text;
    btn.append(key, label);
    els.choices.appendChild(btn);
  });
}

function setBar(els: ReviewElements, ratio: number): void {
  els.progressBar.style.width = `${Math.round(Math.min(1, Math.max(0, ratio)) * 100)}%`;
}

export function renderQuestion(els: ReviewElements, q: Question, position: number, total: number): void {
  els.boot.hidden = true;
  els.summary.hidden = true;
  els.quiz.hidden = false;
  els.progress.textContent = R.progress(position, total);
  setBar(els, (position - 1) / total);
  els.feedback.textContent = '';
  els.feedback.className = 'feedback';
  els.nextBtn.hidden = true;

  const isType = q.kind === 'type';
  els.typeForm.hidden = !isType;
  els.choices.hidden = isType;
  if (q.kind === 'type') {
    els.promptLabel.textContent = R.typeLabel;
    els.prompt.textContent = q.entry.m;
    els.typeInput.value = '';
    els.typeInput.disabled = false;
    els.typeInput.focus();
  } else {
    els.promptLabel.textContent = R.choiceLabel;
    els.prompt.textContent = q.entry.w;
    buildChoices(els, q);
    (els.choices.firstElementChild as HTMLButtonElement | null)?.focus();
  }
}

/** Hien ket qua cau vua tra loi. `chosen` = chi so lua chon (kieu chon). */
export function renderFeedback(els: ReviewElements, q: Question, correct: boolean, chosen?: number): void {
  const text = document.createElement('span');
  text.textContent = correct ? R.right : R.wrong(q.kind === 'type' ? q.entry.w : q.entry.m);
  els.feedback.replaceChildren(icon(correct ? 'checkCircle' : 'x', 18), text);
  els.feedback.className = `feedback ${correct ? 'ok' : 'ng'}`;
  if (q.kind === 'type') {
    els.typeInput.disabled = true;
  } else {
    for (const btn of els.choices.querySelectorAll<HTMLButtonElement>('.choice')) {
      const i = Number(btn.dataset.index);
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('is-right');
      else if (i === chosen) btn.classList.add('is-wrong');
    }
  }
  els.nextBtn.hidden = false;
  els.nextBtn.focus();
}

export function renderSummary(els: ReviewElements, text: string): void {
  els.boot.hidden = true;
  els.quiz.hidden = true;
  els.summary.hidden = false;
  els.progress.textContent = '';
  setBar(els, 1);
  els.summaryText.textContent = text;
  els.closeBtn.focus();
}

/** `withUndo` = hien nut Hoan tac; thong bao loi thi an no. */
export function showToast(els: ReviewElements, text: string, withUndo: boolean): void {
  els.toastText.textContent = text;
  els.undoBtn.hidden = !withUndo;
  els.toast.hidden = false;
}

export function hideToast(els: ReviewElements): void {
  els.toast.hidden = true;
}
