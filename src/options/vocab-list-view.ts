// The "So tu" trong options: tim, xem, xoa tung tu. Chi textContent.
import type { VocabEntry } from '../shared/vocab-schema.ts';
import { listWords, onVocabChanged, removeWord } from '../shared/vocab-store.ts';
import { S } from './options-strings.ts';
import { filterVocab } from './vocab-list-filter.ts';
import { byId as $ } from '../shared/dom-by-id.ts';
import { icon } from '../shared/svg-icons.ts';

/** Kho vai nghin tu: ve het se lam options cham — chi ve chung nay dong khop. */
const RENDER_LIMIT = 200;

function stat(cls: string, name: 'check' | 'close', n: number): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = `stat ${cls}`;
  span.setAttribute('aria-hidden', 'true');
  span.append(icon(name, 12), String(n));
  return span;
}

function buildRow(e: VocabEntry, onDelete: (w: string) => void): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'vocab-row';
  const main = document.createElement('div');
  main.className = 'vocab-main';
  const w = document.createElement('span');
  w.className = 'vocab-word';
  w.textContent = e.w;
  const m = document.createElement('span');
  m.className = 'vocab-meaning';
  m.textContent = e.m;
  main.append(w, m);
  const stats = document.createElement('span');
  stats.className = 'vocab-stats';
  stats.setAttribute('aria-label', S.vocabStats(e.ok, e.ng));
  stats.append(stat('stat-ok', 'check', e.ok), stat('stat-ng', 'close', e.ng));
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'btn btn-icon btn-danger vocab-delete';
  del.title = S.vocabDelete;
  del.appendChild(icon('trash'));
  del.setAttribute('aria-label', S.vocabDeleteAria(e.w));
  del.addEventListener('click', () => onDelete(e.w));
  li.append(main, stats, del);
  return li;
}

export async function mountVocabList(): Promise<void> {
  const search = $<HTMLInputElement>('vocab-search');
  const list = $<HTMLUListElement>('vocab-list');
  const more = $<HTMLElement>('vocab-more');
  let all: VocabEntry[] = [];

  function render(): void {
    const { items, total } = filterVocab(all, search.value, RENDER_LIMIT);
    list.replaceChildren(...items.map((e) => buildRow(e, (w) => {
      removeWord(w).catch((err: unknown) => console.warn('[HT] xoa tu loi:', err));
    })));
    more.textContent =
      total > items.length ? S.vocabMore(total - items.length)
        : all.length > 0 && total === 0 ? S.vocabNoMatch : '';
    (search.parentElement ?? search).hidden = all.length === 0;
  }

  async function reload(): Promise<void> {
    all = await listWords();
    render();
  }

  search.addEventListener('input', render);
  // Xoa o day hay ✓ o cua so on -> storage doi -> ve lai.
  onVocabChanged(() => void reload());
  await reload();
}
