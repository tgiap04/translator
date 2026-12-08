// Dieu phoi mot luot on — KHONG dung DOM, deps tiem tu ngoai de test duoc.
// Moi lan ghi storage xep hang noi tiep: recordResult (doc-sua-ghi) chay xen voi removeWord
// se ghi lai tu vua xoa — "xoa han" thanh "song lai".
import type { VocabEntry } from '../shared/vocab-schema.ts';
import type { Question } from './quiz-builder.ts';
import { answer, createSession, current, dropCurrent, isDone, next, type Session } from './review-session.ts';

export type ReviewDeps = {
  recordResult(word: string, correct: boolean): Promise<void>;
  removeWord(word: string): Promise<VocabEntry | null>;
  restoreEntry(entry: VocabEntry): Promise<void>;
  snooze(minutes: number): Promise<void>;
};

export function createReviewController(questions: readonly Question[], deps: ReviewDeps) {
  let session: Session = createSession(questions);
  let answered = false;
  // Chuoi ghi luon o trang thai resolve: mot lan ghi loi khong chan cac lan sau.
  let writes: Promise<unknown> = Promise.resolve();

  /** Xep viec vao hang. Tra ve promise CUA VIEC DO (reject neu no loi) de UI bao loi. */
  function enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = writes.then(job);
    writes = run.catch((err: unknown) => console.warn('[HT] ghi so tu loi:', err));
    return run;
  }

  return {
    get session(): Session {
      return session;
    },
    current: (): Question | null => current(session),
    isDone: (): boolean => isDone(session),
    isAnswered: (): boolean => answered,

    /** Cham cau hien tai. false = da cham roi / khong con cau. */
    submit(correct: boolean): boolean {
      const q = current(session);
      if (!q || answered) return false;
      answered = true;
      session = answer(session, correct);
      void enqueue(() => deps.recordResult(q.entry.w, correct)).catch(() => undefined);
      return true;
    },

    next(): void {
      session = next(session);
      answered = false;
    },

    /** ✓ da nho: bo cau ngay (UI khong cho storage), xoa han SAU moi lan ghi truoc do. */
    master(): Promise<VocabEntry | null> {
      const q = current(session);
      if (!q) return Promise.resolve(null);
      session = dropCurrent(session);
      answered = false;
      return enqueue(() => deps.removeWord(q.entry.w));
    },

    undo(entry: VocabEntry): Promise<void> {
      return enqueue(() => deps.restoreEntry(entry));
    },

    /** Cho het hang ghi roi moi dat nhac. Reject neu dat nhac loi — UI KHONG duoc dong cua so. */
    snooze(minutes: number): Promise<void> {
      return enqueue(() => deps.snooze(minutes));
    },

    /** Cho het hang ghi (khong bao gio reject) — goi truoc khi dong cua so. */
    flush(): Promise<void> {
      return writes.then(() => undefined);
    },

    /** Luot moi (cua so cu duoc goi lai sau khi da xong luot truoc). */
    reset(nextQuestions: readonly Question[]): void {
      session = createSession(nextQuestions);
      answered = false;
    },
  };
}

export type ReviewController = ReturnType<typeof createReviewController>;
