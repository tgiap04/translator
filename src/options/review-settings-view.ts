// The "On tap" trong options. Trang thai `current` la nguon su that: moi thao tac -> chuan hoa
// qua normalizeReview -> ve lai -> luu. O nhap so bi xoa trong thi giu gia tri cu (numberField).
import { byId as $ } from '../shared/dom-by-id.ts';
import {
  DEFAULT_REVIEW, LIMITS, normalizeReview, numberField, parseTimes, type ReviewSettings,
} from '../shared/review-settings-schema.ts';
import { getReview, onReviewChanged, setReview } from '../shared/review-settings-store.ts';
import { openReviewWindow } from '../shared/review-window-opener.ts';
import { listWords, onVocabChanged } from '../shared/vocab-store.ts';
import { S } from './options-strings.ts';
import { renderEveryChips, renderExtraTimes, renderHourGrid, renderSnoozeChips } from './review-settings-controls.ts';
import { toggleNumber, toggleTime } from './review-settings-edit.ts';

const STATUS_CLEAR_MS = 1800;

export async function mountReviewSettings(): Promise<void> {
  const form = $<HTMLFormElement>('review-form');
  const on = $<HTMLInputElement>('rv-on');
  const schedule = $<HTMLFieldSetElement>('rv-schedule');
  const modeRadios = [...form.querySelectorAll<HTMLInputElement>('input[name="rv-mode"]')];
  const everyPanel = $<HTMLElement>('rv-every-panel');
  const atPanel = $<HTMLElement>('rv-at-panel');
  const every = $<HTMLInputElement>('rv-every');
  const n = $<HTMLInputElement>('rv-n');
  const timeInput = $<HTMLInputElement>('rv-time-input');
  const status = $<HTMLElement>('rv-status');
  const nowBtn = $<HTMLButtonElement>('review-now-btn');
  const countEl = $<HTMLElement>('vocab-count');
  let current: ReviewSettings = DEFAULT_REVIEW;
  let statusTimer: ReturnType<typeof setTimeout> | undefined;

  function setStatus(text: string, isError = false): void {
    clearTimeout(statusTimer);
    status.textContent = text;
    status.classList.toggle('error', isError);
    if (!isError) statusTimer = setTimeout(() => { status.textContent = ''; }, STATUS_CLEAR_MS);
  }

  function render(s: ReviewSettings): void {
    current = s;
    on.checked = s.on;
    schedule.disabled = !s.on;
    for (const r of modeRadios) r.checked = r.value === s.mode;
    everyPanel.hidden = s.mode !== 'every';
    atPanel.hidden = s.mode !== 'at';
    every.value = String(s.every);
    n.value = String(s.n);
    $<HTMLElement>('rv-at-summary').textContent = S.atSummary(s.at, LIMITS.atMax);
    renderEveryChips($('rv-every-chips'), s, (m) => update({ every: m }));
    renderHourGrid($('rv-hours'), s, (t) => update({ at: toggleTime(current.at, t, LIMITS.atMax) }));
    renderExtraTimes($('rv-extra-times'), s, (t) => update({ at: toggleTime(current.at, t, LIMITS.atMax) }));
    renderSnoozeChips($('rv-snooze-chips'), s, (m) => update({ snooze: toggleNumber(current.snooze, m) }));
  }

  function update(patch: Partial<ReviewSettings>): void {
    const next = normalizeReview({ ...current, ...patch });
    render(next);
    setReview(next)
      .then(() => setStatus(S.reviewSaved))
      .catch(() => setStatus(S.reviewSaveFailed, true));
  }

  on.addEventListener('change', () => update({ on: on.checked }));
  for (const r of modeRadios) r.addEventListener('change', () => update({ mode: r.value as ReviewSettings['mode'] }));
  every.addEventListener('change', () => update({ every: numberField(every.value, current.every) }));
  n.addEventListener('change', () => update({ n: numberField(n.value, current.n) }));
  $<HTMLButtonElement>('rv-n-dec').addEventListener('click', () => update({ n: current.n - 1 }));
  $<HTMLButtonElement>('rv-n-inc').addEventListener('click', () => update({ n: current.n + 1 }));

  function addTime(): void {
    const [t] = parseTimes(timeInput.value);
    if (!t) return;
    if (current.at.includes(t)) return;
    if (current.at.length >= LIMITS.atMax) {
      setStatus(S.atFull(LIMITS.atMax), true);
      return;
    }
    update({ at: toggleTime(current.at, t, LIMITS.atMax) });
    timeInput.value = '';
  }
  $<HTMLButtonElement>('rv-time-add').addEventListener('click', addTime);
  timeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addTime(); }
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  async function refreshCount(): Promise<void> {
    const count = (await listWords()).length;
    countEl.textContent = S.vocabCount(count);
    nowBtn.disabled = count === 0;
  }

  nowBtn.addEventListener('click', () => {
    openReviewWindow().catch(() => setStatus(S.reviewOpenFailed, true));
  });

  render(await getReview());
  // Doi tu noi khac (may khac qua sync, tab options thu hai) -> ve lai.
  onReviewChanged(render);
  onVocabChanged(() => void refreshCount());
  await refreshCount();
}
