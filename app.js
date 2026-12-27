// Small enhancements. Every page works as plain links and text without this file.
const $ = s => document.querySelector(s);
const root = document.body.dataset.root;
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
const matches = (hay, q) => q.split(' ').every(w => hay.includes(w));

// Home: word card
const deck = $('#deck') && JSON.parse($('#deck').textContent);
if (deck) {
  const card = $('.card-word');
  let i = Math.max(0, deck.findIndex(c => c.w === card.querySelector('.w').textContent));
  $('#next').addEventListener('click', () => {
    i = (i + 7) % deck.length;
    const c = deck[i];
    card.querySelector('.w').textContent = c.w;
    card.querySelector('.pos').textContent = c.p;
    card.querySelector('.d').textContent = c.d;
    const x = card.querySelector('.x');
    const m = c.x.match(new RegExp(`\\b${c.w.slice(0, Math.max(3, c.w.length - 3))}[\\w'’]*`, 'i'));
    x.replaceChildren(...(m ? [c.x.slice(0, m.index), el('mark', m[0]), c.x.slice(m.index + m[0].length)] : [c.x]));
    const a = card.querySelector('.from a');
    a.textContent = c.b; a.href = c.u;
    card.classList.remove('new'); void card.offsetWidth; card.classList.add('new');
  });
}

// Home: search free lists and collections as you type. Enter goes to the full index.
const hits = $('#hits');
if (hits) {
  let data;
  $('#q').addEventListener('input', async ev => {
    const q = norm(ev.target.value);
    if (!q) return hits.replaceChildren();
    data ??= await fetch(root + 'search.json').then(r => r.json());
    if (norm($('#q').value) !== q) return;
    const found = data.filter(d => matches(norm(d.t + ' ' + (d.a ?? '')), q)).slice(0, 7);
    hits.replaceChildren(...(found.length ? found.map(d => { const a = el('a', d.t); a.href = root + d.u; a.append(el('span', d.k)); return a; }) : [el('p', 'No list with that name yet. Press Find it to search every workbook title.')]));
  });
}

// All workbooks: filter
const index = $('#index');
if (index) {
  const blocks = [...index.querySelectorAll('.block')].map(b => ({b, name: norm(b.querySelector('h2').textContent), li: [...b.querySelectorAll('li')].map(n => ({n, t: norm(n.textContent)}))}));
  const run = () => {
    const q = norm($('#q').value); let n = 0;
    for (const {b, name, li} of blocks) {
      let shown = 0;
      for (const x of li) { const ok = !q || matches(name + ' ' + x.t, q); x.n.hidden = !ok; shown += ok; }
      b.hidden = !shown; n += shown;
    }
    $('#count').textContent = q ? `${n} found` : '';
    $('#none').hidden = n > 0;
  };
  $('#q').value = new URLSearchParams(location.search).get('q') ?? '';
  $('#q').addEventListener('input', run);
  $('.find').addEventListener('submit', ev => { ev.preventDefault(); run(); });
  run();
}

// Word list: print, quiz mode, Korean
$('[data-print]')?.addEventListener('click', () => print());
const words = $('#words');
if (words) {
  const cls = {quiz: 'quiz', ko: 'show-ko'}, label = {quiz: ['Hide meanings', 'Show meanings'], ko: ['Show Korean', 'Hide Korean']};
  for (const b of words.querySelectorAll('[data-toggle]')) b.addEventListener('click', () => {
    const k = b.dataset.toggle, on = words.classList.toggle(cls[k]);
    b.setAttribute('aria-pressed', on); b.textContent = label[k][+on];
    if (k === 'quiz') for (const d of words.querySelectorAll('.word')) { d.classList.remove('open'); d.querySelector('.d').tabIndex = on ? 0 : -1; }
  });
  words.addEventListener('click', ev => { if (words.classList.contains('quiz')) ev.target.closest('.word')?.classList.toggle('open'); });
}

// Classic list: one-question quiz from the pin
const ask = $('#quiz');
if (ask) ask.addEventListener('click', ev => {
  const b = ev.target.closest('[data-pick]'); if (!b) return;
  const right = b.dataset.pick === '1', out = ask.querySelector('[role=status]');
  b.classList.add(right ? 'right' : 'wrong'); out.textContent = right ? out.dataset.right : out.dataset.wrong;
});

// Pinterest boards: load the official script once, only when a board is close to the screen
const boards = $('.pinboards');
if (boards) {
  const seen = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return;
    seen.disconnect();
    const s = el('script'); s.async = true; s.src = 'https://assets.pinterest.com/js/pinit.js'; document.body.append(s);
  }, {rootMargin: '600px'});
  seen.observe(boards);
}
