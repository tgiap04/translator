// Trang thai mot phien on — ham THUAN, khong dung DOM, khong dung storage.
import type { Question } from './quiz-builder.ts';

export type Session = {
  readonly questions: readonly Question[];
  readonly index: number;
  /** so cau tra loi dung */
  readonly correct: number;
  /** so cau da tra loi (✓ truoc khi tra loi thi khong tinh) */
  readonly answered: number;
};

export function createSession(questions: readonly Question[]): Session {
  return { questions: [...questions], index: 0, correct: 0, answered: 0 };
}

export function current(s: Session): Question | null {
  return s.questions[s.index] ?? null;
}

export function answer(s: Session, correct: boolean): Session {
  return { ...s, answered: s.answered + 1, correct: s.correct + (correct ? 1 : 0) };
}

export function next(s: Session): Session {
  return { ...s, index: s.index + 1 };
}

/** ✓ da nho: bo cau hien tai khoi phien; cau sau don len cung vi tri. */
export function dropCurrent(s: Session): Session {
  return { ...s, questions: s.questions.filter((_, i) => i !== s.index) };
}

export function isDone(s: Session): boolean {
  return s.index >= s.questions.length;
}
