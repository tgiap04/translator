// Chuoi CSS nhet vao <style> trong shadow root.
// :host { all: initial } BAT BUOC dau tien: Shadow DOM chan CSS selector cua
// trang nhung KHONG chan thuoc tinh ke thua (font-size, color, line-height,
// direction, visibility van chay qua shadow boundary). all:initial cat dut.
//
// CAI GIA CUA all:initial: no ghi de LUON luat cua trinh duyet
//   [popover]:not(:popover-open) { display: none }
// -> hidePopover() dong popover ve mat logic nhung no VAN HIEN tren man hinh.
// Phai tu tra lai luat do, neu khong tooltip khong bao gio tat duoc.

export const TOOLTIP_STYLES = `
:host {
  all: initial;
  /* all:initial dat color-scheme ve normal -> scrollbar va form control trong
     tooltip khong theo theme. Khai lai de chung theo trinh duyet. */
  color-scheme: light dark;
}

:host(:not(:popover-open)) {
  display: none !important;
}

* {
  box-sizing: border-box;
}

/* Cung bang mau voi trang cai dat (zode-kit, landing moi): xam-den trung tinh, nhan gan trang. */
.card {
  --bg: #ffffff;
  --bg-2: #f1f1f3;
  --fg: #17171a;
  --border: #e6e6e9;
  --muted: #5c5c63;
  --accent: #17171a;
  --accent-soft: rgb(0 0 0 / .05);
  --star: #17171a;
  --danger: #b4403b;

  display: block;
  width: 336px;
  max-width: min(336px, calc(100vw - 16px));
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--fg);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 2px 4px rgb(0 0 0 / .04), 0 16px 40px -12px rgb(0 0 0 / .22);
  overflow: hidden;
  animation: tkm-in 140ms cubic-bezier(.2, .7, .3, 1);
}

@media (prefers-color-scheme: dark) {
  .card {
    --bg: #171719;
    --bg-2: #111113;
    --fg: #e8e8ea;
    --border: #2b2b2f;
    --muted: #85858c;
    --accent: #e8e8ea;
    --accent-soft: rgb(255 255 255 / .07);
    --star: #f4f4f6;
    --danger: #e88c88;
    box-shadow: 0 2px 4px rgb(0 0 0 / .4), 0 16px 40px -12px rgb(0 0 0 / .8);
  }
}

@keyframes tkm-in {
  from { opacity: 0; transform: translateY(4px) scale(.98); }
}

.header {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 8px 8px 8px 12px;
}

.pair-label {
  margin-right: auto;
  padding: 2px 8px;
  border-radius: 999px;
  font-weight: 650;
  font-size: 11px;
  letter-spacing: .04em;
  color: var(--accent);
  background: var(--accent-soft);
  white-space: nowrap;
}

button {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 28px;
  min-height: 28px;
  padding: 0 6px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
  transition: background 120ms ease, color 120ms ease;
}

button svg {
  width: 16px;
  height: 16px;
  flex: none;
}

button:hover {
  background: var(--bg-2);
  color: var(--fg);
}

button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

button[hidden] {
  display: none;
}

.save-btn[aria-pressed="true"] {
  color: var(--star);
}

.source {
  margin: 0 12px;
  padding: 6px 10px;
  font-size: 12.5px;
  color: var(--muted);
  background: var(--bg-2);
  border-radius: 8px;
  white-space: pre-wrap;
  word-break: break-word;
}

.source:empty {
  display: none;
}

.body {
  padding: 10px 14px 12px;
  max-height: 320px;
  overflow-y: auto;
  overscroll-behavior: contain;
  font-size: 15px;
  font-weight: 500;
  white-space: pre-wrap;
  word-break: break-word;
}

.body.error {
  color: var(--danger);
  font-size: 13.5px;
}

.body .hint {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  font-weight: 400;
  color: var(--muted);
}

.pending-row {
  display: inline-flex;
  align-items: center;
  color: var(--muted);
  font-size: 13.5px;
}

.spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 8px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: tkm-spin 0.7s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .card {
    animation: none;
  }
  .spinner {
    animation: tkm-pulse 1.2s ease-in-out infinite;
    border-top-color: var(--border);
  }
}

@keyframes tkm-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes tkm-pulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}

.footer {
  display: flex;
  justify-content: flex-end;
  padding: 6px 8px;
  border-top: 1px solid var(--border);
  background: var(--bg-2);
}

.footer:has(> button[hidden]:only-child) {
  display: none;
}
`;
