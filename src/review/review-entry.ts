// Cua so on tap: noi DOM voi review-controller (logic + thu tu ghi nam o do, co test).
import { getReview } from '../shared/review-settings-store.ts';
import { snoozeReview } from '../shared/review-snooze.ts';
import type { VocabEntry } from '../shared/vocab-schema.ts';
import { listWords, recordResult, removeWord, restoreEntry } from '../shared/vocab-store.ts';
import { isTypedCorrect } from './answer-check.ts';
import { buildQuiz } from './quiz-builder.ts';
import { createReviewController } from './review-controller.ts';
import { R } from './review-strings.ts';
import * as view from './review-view.ts';

const UNDO_MS = 5000;

const els = view.getElements();
const ctl = createReviewController([], { recordResult, removeWord, restoreEntry, snooze: snoozeReview });
let undoTimer: ReturnType<typeof setTimeout> | undefined;
// Mo cua so la co ca startRound luc nap LAN focus — phien rong luc do cung la "xong".
let loading = false;

function show(): void {
  const q = ctl.current();
  if (!q) {
    view.renderSummary(els, R.summary(ctl.session.correct, ctl.session.answered));
    return;
  }
  view.renderQuestion(els, q, ctl.session.index + 1, ctl.session.questions.length);
}

function submit(correct: boolean, chosen?: number): void {
  const q = ctl.current();
  if (q && ctl.submit(correct)) view.renderFeedback(els, q, correct, chosen);
}

function offerUndo(entry: VocabEntry): void {
  clearTimeout(undoTimer);
  view.showToast(els, R.removed(entry.w), true);
  els.undoBtn.onclick = () => {
    clearTimeout(undoTimer);
    view.hideToast(els);
    ctl.undo(entry).catch(() => view.showToast(els, R.undoFailed, false));
  };
  undoTimer = setTimeout(() => view.hideToast(els), UNDO_MS);
}

function master(): void {
  const pending = ctl.master();
  show();
  pending
    .then((removed) => { if (removed) offerUndo(removed); })
    .catch(() => view.showToast(els, R.removeFailed, false));
}

/** Dong cua so SAU khi ghi xong — dong giua chung la mat ket qua. */
function closeWindow(): void {
  void ctl.flush().then(() => window.close());
}

/** Luot moi tu kho hien tai. Dung khi mo cua so va khi alarm goi lai cua so da xong luot. */
async function startRound(): Promise<void> {
  if (loading) return;
  loading = true;
  try {
    const [words, settings] = await Promise.all([listWords(), getReview()]);
    view.fillSnooze(els, settings.snooze);
    if (words.length === 0) {
      view.renderSummary(els, R.empty);
      return;
    }
    ctl.reset(buildQuiz(words, settings.n, Math.random));
    show();
  } catch {
    view.renderSummary(els, R.loadFailed);
  } finally {
    loading = false;
  }
}

function wire(): void {
  els.typeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = ctl.current();
    if (!q || !els.typeInput.value.trim()) return;
    submit(isTypedCorrect(els.typeInput.value, q.entry.w));
  });
  els.choices.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.choice');
    const q = ctl.current();
    if (!btn || q?.kind !== 'choice') return;
    const i = Number(btn.dataset.index);
    submit(i === q.answer, i);
  });
  // Phim 1-4 chon dap an. Bo qua khi dang o o nhap / o chon moc hoan (phim so la cua o do).
  // Enter o "Tiep" do nut tu xu ly (dang focus) — khong bat Enter o day.
  document.addEventListener('keydown', (e) => {
    const q = ctl.current();
    if (q?.kind !== 'choice' || ctl.isAnswered()) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    const i = Number(e.key) - 1;
    if (Number.isInteger(i) && i >= 0 && i < q.options.length) submit(i === q.answer, i);
  });
  els.nextBtn.addEventListener('click', () => {
    ctl.next();
    show();
  });
  els.masterBtn.addEventListener('click', master);
  els.closeBtn.addEventListener('click', closeWindow);
  els.skipBtn.addEventListener('click', closeWindow);
  els.snoozeBtn.addEventListener('click', () => {
    const minutes = Number(els.snoozeSelect.value);
    if (!(minutes > 0)) return;
    // Dat nhac that bai thi KHONG dong — dong la nguoi dung mat luon loi nhac.
    ctl.snooze(minutes).then(() => window.close(), () => view.showToast(els, R.snoozeFailed, false));
  });
  // Cua so de mo san tu luot truoc: alarm chi keo no len truoc. Da xong luot -> bat dau luot moi.
  window.addEventListener('focus', () => {
    if (ctl.isDone()) void startRound();
  });
}

wire();
void startRound();
