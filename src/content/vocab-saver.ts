// Noi tooltip voi kho tu: tu luu sau khi dich en->vi, va nut ★ luu/bo luu tay.
// Loi storage KHONG duoc lam hong viec hien ban dich — nuot loi, ★ ve trang thai an toan.
import type { TooltipController } from '../shared/translate-contract.ts';
import { normalizeKey, shouldAutoSave } from '../shared/vocab-schema.ts';
import { hasWord, removeWord, saveWord } from '../shared/vocab-store.ts';

const SOURCE = 'en';
const TARGET = 'vi';

export type VocabSaverOptions = {
  /**
   * Tab an danh. Manifest de che do "spanning" mac dinh: an danh dung CHUNG storage.local voi
   * profile thuong -> tu tra trong an danh se hien lai o cua so on. Nen khong luu gi o day.
   */
  incognito?: boolean;
};

function defaultIncognito(): boolean {
  return typeof chrome !== 'undefined' && chrome.extension?.inIncognitoContext === true;
}

export function createVocabSaver(
  tooltip: Pick<TooltipController, 'setSaved'>,
  opts: VocabSaverOptions = {},
) {
  const incognito = opts.incognito ?? defaultIncognito();
  const metaFor = (sourceText: string) => ({ source: SOURCE, target: TARGET, sourceText });

  async function afterTranslateAsync(sourceText: string, translated: string): Promise<void> {
    const meta = metaFor(sourceText);
    try {
      // Ban dich y nguyen ban goc = text khong phai tieng Anh (vd bam nham chieu tren chu Viet).
      const untranslated = normalizeKey(translated) === normalizeKey(sourceText);
      if (!untranslated && shouldAutoSave(sourceText, SOURCE, TARGET)) {
        const saved = await saveWord(sourceText, translated);
        tooltip.setSaved(saved ? 'saved' : 'unsaved', meta);
        return;
      }
      tooltip.setSaved((await hasWord(sourceText)) ? 'saved' : 'unsaved', meta);
    } catch (err) {
      console.warn('[HT] luu tu loi:', err);
      tooltip.setSaved('unsaved', meta);
    }
  }

  /** Goi sau MOI ban dich xong. Chi chieu en->vi moi dinh toi kho tu. */
  function afterTranslate(sourceText: string, translated: string, source: string, target: string): void {
    if (source !== SOURCE || target !== TARGET) return; // ★ da o 'hidden' tu luc show/retry
    if (incognito) {
      tooltip.setSaved('hidden', metaFor(sourceText));
      return;
    }
    void afterTranslateAsync(sourceText, translated);
  }

  async function toggleAsync(sourceText: string, translated: string, saved: boolean): Promise<void> {
    const meta = metaFor(sourceText);
    try {
      if (saved) {
        await removeWord(sourceText);
        tooltip.setSaved('unsaved', meta);
      } else {
        const ok = await saveWord(sourceText, translated);
        tooltip.setSaved(ok ? 'saved' : 'unsaved', meta);
      }
    } catch (err) {
      console.warn('[HT] luu/bo tu loi:', err);
      // Giu nguyen trang thai cu: storage hong thi khong doan bua la da luu/xoa.
      tooltip.setSaved(saved ? 'saved' : 'unsaved', meta);
    }
  }

  function toggle(sourceText: string, translated: string, saved: boolean): void {
    if (incognito) {
      tooltip.setSaved('hidden', metaFor(sourceText));
      return;
    }
    void toggleAsync(sourceText, translated, saved);
  }

  return { afterTranslate, toggle };
}
