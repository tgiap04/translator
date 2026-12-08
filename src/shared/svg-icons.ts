// Bo icon SVG net (24x24, stroke 2, bo tron) — mot kieu duy nhat cho tooltip, options, cua so on.
// Dung DOM (createElementNS), khong innerHTML: chay duoc trong shadow root closed cua tooltip
// va khong mo duong XSS. Khong tai file ngoai — giu cam ket zero-network.

const NS = 'http://www.w3.org/2000/svg';

type Shape = ['path', string] | ['circle', number, number, number] | ['rect', number, number, number, number, number];

const ICONS = {
  star: [['path', 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z']],
  swap: [['path', 'M8 3 4 7l4 4'], ['path', 'M4 7h16'], ['path', 'm16 21 4-4-4-4'], ['path', 'M20 17H4']],
  close: [['path', 'M18 6 6 18'], ['path', 'm6 6 12 12']],
  check: [['path', 'M20 6 9 17l-5-5']],
  copy: [
    ['rect', 9, 9, 13, 13, 2],
    ['path', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
  ],
  clock: [['circle', 12, 12, 10], ['path', 'M12 6v6l4 2']],
  trash: [
    ['path', 'M3 6h18'],
    ['path', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6'],
    ['path', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
  ],
  plus: [['path', 'M12 5v14'], ['path', 'M5 12h14']],
  minus: [['path', 'M5 12h14']],
  x: [['circle', 12, 12, 10], ['path', 'm15 9-6 6'], ['path', 'm9 9 6 6']],
  checkCircle: [['circle', 12, 12, 10], ['path', 'm9 12 2 2 4-4']],
  arrowRight: [['path', 'M5 12h14'], ['path', 'm12 5 7 7-7 7']],
} satisfies Record<string, Shape[]>;

export type IconName = keyof typeof ICONS;

export function icon(name: IconName, size = 16, filled = false): SVGSVGElement {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', filled ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const shape of ICONS[name] as Shape[]) {
    const el = document.createElementNS(NS, shape[0]);
    if (shape[0] === 'path') el.setAttribute('d', shape[1]);
    else if (shape[0] === 'circle') {
      el.setAttribute('cx', String(shape[1]));
      el.setAttribute('cy', String(shape[2]));
      el.setAttribute('r', String(shape[3]));
    } else {
      const [, x, y, w, h, r] = shape;
      for (const [k, v] of Object.entries({ x, y, width: w, height: h, rx: r })) el.setAttribute(k, String(v));
    }
    svg.appendChild(el);
  }
  return svg;
}

/** Thay noi dung cua nut bang icon (+ nhan chu tuy chon). Nhan chu dat bang textContent. */
export function setIconLabel(target: HTMLElement, name: IconName, label?: string, filled = false): void {
  target.replaceChildren(icon(name, 16, filled));
  if (label) {
    const span = document.createElement('span');
    span.textContent = label;
    target.appendChild(span);
  }
}
