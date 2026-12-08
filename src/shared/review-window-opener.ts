// Mo cua so on tap — DUY NHAT mot cua so. Dung chung cho service worker (alarm) va options (On ngay).
// id cua so giu trong storage.session: service worker MV3 bi tat bat cu luc nao, bien toan cuc mat.
const WIN_KEY = 'rvWin';

export const REVIEW_WINDOW = { width: 440, height: 620 } as const;

export async function openReviewWindow(): Promise<void> {
  const got = await chrome.storage.session.get(WIN_KEY);
  const id = got?.[WIN_KEY];
  if (typeof id === 'number') {
    try {
      // Con song -> keo len truoc, khong mo them cua so thu hai.
      await chrome.windows.update(id, { focused: true });
      return;
    } catch {
      // Cua so da dong: id cu het hieu luc, mo moi ben duoi.
    }
  }
  const win = await chrome.windows.create({
    url: chrome.runtime.getURL('review.html'),
    type: 'popup',
    focused: true,
    ...REVIEW_WINDOW,
  });
  if (typeof win?.id === 'number') await chrome.storage.session.set({ [WIN_KEY]: win.id });
}
