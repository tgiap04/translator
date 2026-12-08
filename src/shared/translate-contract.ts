// CONTRACT — dong bang sau phase 02. Ranh gioi giua tooltip (06) va engine (07).
// 2026-12: them nut ★ luu tu (onToggleSave, setSaved) — mo rong, khong pha cai cu.

export type TranslateErrorKind =
  | 'NO_API'          // Chrome < 138 hoac khong co Translator
  | 'NEEDS_DOWNLOAD'  // availability = 'downloadable' -> chi duong sang options
  | 'DOWNLOADING'     // availability = 'downloading'
  | 'UNSUPPORTED'     // availability = 'unavailable'
  | 'CREATE_FAILED'
  | 'QUOTA'           // doan vuot gioi han cua bo dich
  | 'ABORTED'         // bi huy — tang tren PHAI im lang
  | 'UNKNOWN';

export class TranslateError extends Error {
  readonly kind: TranslateErrorKind;
  /** Mot goi y hanh dong duy nhat, tieng Viet, hien duoi thong diep. */
  readonly action?: string;

  constructor(kind: TranslateErrorKind, message: string, action?: string) {
    super(message);
    this.name = 'TranslateError';
    this.kind = kind;
    this.action = action;
  }
}

export interface TranslateProvider {
  /** Throw TranslateError. onPartial nhan tung chunk khi streaming kha dung. */
  translate(
    text: string,
    source: string,
    target: string,
    signal: AbortSignal,
    onPartial?: (chunk: string) => void,
  ): Promise<string>;
}

export type TooltipState =
  | { kind: 'PENDING' }
  | { kind: 'OK'; translated: string }
  | { kind: 'ERROR'; message: string; action?: string; actionKind?: 'OPEN_OPTIONS' }
  | { kind: 'TOO_LONG'; length: number; max: number }
  | { kind: 'NO_SELECTION' };

export type TooltipCallbacks = {
  /** User bam doi chieu / doi ngon ngu dich. sourceText giu trong state, KHONG doc lai Selection. */
  onRetryWithPair: (source: string, target: string, sourceText: string) => void;
  onOpenOptions: () => void;
  /** Tooltip dong -> huy viec dich nen. Khong huy la tot tai nguyen cho ket qua khong ai xem. */
  onHide?: () => void;
  /** User bam ★. `saved` = trang thai TRUOC khi bam. */
  onToggleSave?: (sourceText: string, translated: string, saved: boolean) => void;
};

/** 'hidden' = khong hien ★ (chieu vi->en, dang dich, loi...). */
export type SaveState = 'hidden' | 'saved' | 'unsaved';

export interface TooltipController {
  show(rect: DOMRect, state: TooltipState, meta: { source: string; target: string; sourceText: string }): void;
  update(state: TooltipState): void;
  hide(): void;
  /**
   * Dat trang thai ★. Bo qua neu tooltip da chuyen sang doan/chieu khac (`target` khong khop) —
   * ket qua storage ve muon khong duoc de len tooltip moi (vd vua bam ⇄).
   */
  setSaved(state: SaveState, target: { source: string; target: string; sourceText: string }): void;
  /** True neu node nam trong shadow tree cua tooltip — dung de bo qua keydown cua chinh minh. */
  owns(node: EventTarget | null): boolean;
}
