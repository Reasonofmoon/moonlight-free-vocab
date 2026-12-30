// The word bench on the home page and on each book page. The full list below it works without this file.
import {MAX, LABEL, indexHtml, wordHtml, sheetHtml, offerHtml, pagesHtml} from './bench-view.js';

const $ = s => document.querySelector(s), bench = $('#bench'), root = document.body.dataset.root;
const lang = new URLSearchParams(location.search).get('lang') === 'ko' ? 'ko' : 'en', t = LABEL[lang];
let book = JSON.parse($('#book-data').textContent);
const st = {s: 0, w: 0, hide: false, ko: lang === 'ko'}, pick = $('#pick'), list = $('#words');

// The sheet stays in this browser, so words from several books can share one page.
const KEY = 'moonlight-sheet-1';
let sheet = [], kind = 'match';
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v?.sheet)) { sheet = v.sheet.filter(x => Array.isArray(x?.w) && x.w.length >= 7 && x.b).slice(0, MAX); kind = ['list', 'match', 'blank'].includes(v.kind) ? v.kind : 'match'; } } catch {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({sheet, kind})); } catch {} };
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const has = word => sheet.some(x => same(x.w[0], word));
const add = w => { if (!has(w[0]) && sheet.length < MAX) sheet.push({w: w.slice(0, 7), b: book.t}); };
const drop = word => { sheet = sheet.filter(x => !same(x.w[0], word)); };

const bar = document.createElement('div'); bar.className = 'bar'; bar.hidden = true; document.body.append(bar);
const say = document.createElement('p'); say.className = 'vh'; say.setAttribute('role', 'status'); document.body.append(say);

function fit() {
  const e = $('.big'); e.style.fontSize = '';
  if (e.scrollWidth > e.clientWidth) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * e.clientWidth / e.scrollWidth * .985 + 'px';
}
function drawSheet() {
  $('#sheet').innerHTML = sheetHtml(sheet, book, st, kind, lang);
  bar.hidden = !sheet.length;
  bar.innerHTML = `<span>${t.bar(sheet.length)}</span><button type="button" class="btn main" data-act="sheet">${t.make}</button>`;
  for (const b of document.querySelectorAll('.add')) { const on = has(b.dataset.word); b.classList.toggle('on', on); b.textContent = on ? (lang === 'ko' ? '빼기' : 'Remove') : (lang === 'ko' ? '넣기' : 'Add'); b.setAttribute('aria-label', b.dataset.word + ', ' + (on ? t.remove : t.add)); }
}
function draw() {
  $('#bench-index').innerHTML = indexHtml(book, st, has, lang, list ? '' : `${root}words/${book.s}/`);
  $('#word').innerHTML = wordHtml(book, st, has, lang, root);
  if (!('speechSynthesis' in window)) $('[data-act=say]').remove();
  $('#offer').innerHTML = offerHtml(book, lang);
  const all = $('#to-book'); if (all) { all.href = `${root}words/${book.s}/`; all.textContent = t.all(book.t); }
  fit(); drawSheet();
}
const word = () => book.c[st.s].w[st.w];
function go(s, w) { st.s = s; st.w = w; draw(); }
function step(d) { const n = (st.s * 8 + st.w + d + 64) % 64; go(Math.floor(n / 8), n % 8); say.textContent = word()[0]; }
function fromHash() {
  const m = /^#w-([1-8])-([1-8])$/.exec(location.hash); if (!m) return false;
  go(m[1] - 1, m[2] - 1); bench.scrollIntoView(); return true;
}

// Print preview. While it is open the page prints the sheet; otherwise it prints the full list.
const dlg = document.createElement('dialog'), out = document.createElement('div'); out.id = 'print';
dlg.setAttribute('aria-label', t.preview);
dlg.innerHTML = `<div class="dbar"><span>${t.preview}</span><div><button type="button" class="btn" data-act="close">${t.close}</button><button type="button" class="btn main" data-act="print">${t.print}</button></div></div><div class="skipped"></div><div class="pages"></div>`;
document.body.append(dlg, out);
dlg.addEventListener('close', () => document.body.classList.remove('sheet-open'));
dlg.addEventListener('click', ev => { if (ev.target === dlg) dlg.close(); });
function openSheet() {
  if (!sheet.length) return;
  const {html, skipped} = pagesHtml(sheet, kind, lang);
  dlg.querySelector('.pages').innerHTML = html; out.innerHTML = html;
  dlg.querySelector('.skipped').replaceChildren(...skipped.map(([a, b]) => Object.assign(document.createElement('p'), {textContent: t.skipped(a, b)})));
  document.body.classList.add('sheet-open'); dlg.showModal(); dlg.scrollTop = 0;
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-sec],[data-w],[data-rm],[data-act]'); if (!b || !(b.closest('#bench') || b.closest('.bar') || b.closest('dialog'))) return;
  const d = b.dataset, again = sel => $(sel)?.focus({preventScroll: true});
  if (d.sec) { if (ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); go(+d.sec, 0); return again(`[data-sec="${d.sec}"]`); }
  if (d.w) { go(st.s, +d.w); return again(`[data-w="${d.w}"]`); }
  if (d.rm) { drop(d.rm); save(); draw(); return again('.chips button, #sheet .btn'); }
  switch (d.act) {
    case 'say': { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(word()[0]); u.lang = 'en-US'; u.rate = .85; return speechSynthesis.speak(u); }
    case 'hide': st.hide = !st.hide; break;
    case 'ko': st.ko = !st.ko; break;
    case 'add': if (has(word()[0])) drop(word()[0]); else if (sheet.length < MAX) add(word()); else { say.textContent = ''; say.textContent = t.full; } save(); break;
    case 'section': book.c[st.s].w.forEach(add); save(); break;
    case 'clear': sheet = []; save(); break;
    case 'prev': step(-1); return again('[data-act=prev]');
    case 'next': step(1); return again('[data-act=next]');
    case 'sheet': return openSheet();
    case 'close': return dlg.close();
    case 'print': return print();
  }
  draw(); again(`#bench [data-act="${d.act}"]:not([disabled])`);
});
bench.addEventListener('change', ev => { if (ev.target.name === 'kind') { kind = ev.target.value; save(); } });
$('#bench-index').addEventListener('keydown', ev => {
  if (!ev.target.closest('.rows') || !['ArrowDown', 'ArrowUp'].includes(ev.key)) return;
  ev.preventDefault(); step(ev.key === 'ArrowDown' ? 1 : -1); $('.rows [aria-current]').focus();
});

// Home: another book loads into the bench. If that fails, open its page.
pick?.addEventListener('change', async () => {
  const slug = pick.value;
  try {
    const r = await fetch(`${root}words/${slug}/data.json`); if (!r.ok) throw 0;
    const next = await r.json(); if (pick.value !== slug) return;
    book = next; go(0, 0);
  } catch { location.href = `${root}words/${slug}/`; }
});

// Book page: an Add button beside every word in the full list.
if (list) {
  list.querySelectorAll('.chapter').forEach((c, s) => c.querySelectorAll('.word').forEach((n, i) => {
    const w = book.c[s].w[i], b = Object.assign(document.createElement('button'), {type: 'button', className: 'add'}); b.dataset.word = w[0];
    b.addEventListener('click', ev => { ev.stopPropagation(); if (has(w[0])) drop(w[0]); else add(w); save(); draw(); });
    n.append(b);
  }));
}

read();
if (pick && pick.value !== book.s) pick.value = book.s; // a reload may keep the old choice
if (!fromHash()) draw();
addEventListener('hashchange', fromHash);
addEventListener('resize', fit);
addEventListener('storage', ev => { if (ev.key === KEY) { read(); draw(); } });
document.fonts?.ready.then(fit);
