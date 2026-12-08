// Ve cac o bam cua the "On tap": chu ky, luoi 24 gio, gio le, moc "nhac lai sau".
// Ham ve thuan DOM — trang thai va luu nam o review-settings-view.ts.
import { LIMITS, type ReviewSettings } from '../shared/review-settings-schema.ts';
import { icon } from '../shared/svg-icons.ts';
import { S } from './options-strings.ts';
import { hourLabel } from './review-settings-edit.ts';

export const EVERY_PRESETS = [15, 30, 60, 120, 240] as const;
export const SNOOZE_PRESETS = [5, 10, 15, 30, 60, 120] as const;

function chip(label: string, pressed: boolean, onClick: () => void, extraClass = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `chip ${extraClass}`.trim();
  b.textContent = label;
  b.setAttribute('aria-pressed', String(pressed));
  b.addEventListener('click', onClick);
  return b;
}

export function renderEveryChips(host: HTMLElement, s: ReviewSettings, pick: (m: number) => void): void {
  host.replaceChildren(...EVERY_PRESETS.map((m) => chip(S.minutesLabel(m), s.every === m, () => pick(m))));
}

/** Luoi 24 o gio tron. Da du toi da moc thi khoa cac o chua chon (van bo duoc o da chon). */
export function renderHourGrid(host: HTMLElement, s: ReviewSettings, toggle: (t: string) => void): void {
  const full = s.at.length >= LIMITS.atMax;
  const cells = Array.from({ length: 24 }, (_, h) => {
    const t = hourLabel(h);
    const pressed = s.at.includes(t);
    const night = h < 6 || h >= 22;
    const b = chip(t, pressed, () => toggle(t), night ? 'is-night' : '');
    b.disabled = full && !pressed;
    b.setAttribute('aria-label', S.hourAria(t, pressed));
    return b;
  });
  host.replaceChildren(...cells);
}

/** Gio le (khong tron gio) da chon — moi o co dau × de bo. */
export function renderExtraTimes(host: HTMLElement, s: ReviewSettings, remove: (t: string) => void): void {
  const extras = s.at.filter((t) => !t.endsWith(':00'));
  host.replaceChildren(
    ...extras.map((t) => {
      const b = chip(t, true, () => remove(t));
      b.appendChild(icon('close', 14));
      b.setAttribute('aria-label', S.removeTimeAria(t));
      return b;
    }),
  );
}

export function renderSnoozeChips(host: HTMLElement, s: ReviewSettings, toggle: (m: number) => void): void {
  // Moc nguoi dung da co tu ban cu (vd 45) van hien de bo duoc.
  const all = [...new Set([...SNOOZE_PRESETS, ...s.snooze])].sort((a, b) => a - b);
  host.replaceChildren(...all.map((m) => chip(S.minutesLabel(m), s.snooze.includes(m), () => toggle(m))));
}
