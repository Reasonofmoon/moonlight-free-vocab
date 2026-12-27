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
  const ko = new URLSearchParams(location.search).get('lang') === 'ko';
  if (ko) korean();
  const cls = {quiz: 'quiz', ko: 'show-ko'}, label = ko ? {quiz: ['뜻 가리기', '뜻 보기'], ko: ['한글 뜻 보기', '한글 뜻 숨기기']} : {quiz: ['Hide meanings', 'Show meanings'], ko: ['Show Korean', 'Hide Korean']};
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

// Word page in Korean (?lang=ko): Korean labels, Korean meanings open from the start
function korean() {
  const POS = {noun: '명사', verb: '동사', adjective: '형용사', adj: '형용사', adverb: '부사', adv: '부사', preposition: '전치사', prep: '전치사', phrase: '구', interjection: '감탄사', conjunction: '접속사', pronoun: '대명사'};
  const put = (sel, text) => { const n = $(sel); if (n) n.textContent = text; return n; };
  const classic = document.body.classList.contains('classic'), h1 = $('h1'), n = words.querySelectorAll('.word').length;
  const name = h1.dataset.ko ?? h1.textContent.replace(/ vocabulary list$/, ''), middle = $('.book-head .lead strong');
  document.documentElement.lang = 'ko';
  const font = el('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;700&display=swap'; document.head.append(font);
  if (h1.dataset.ko) { const s = el('small', h1.textContent.replace(/ vocabulary list$/, '')); s.lang = 'en'; h1.replaceChildren(name + ' 단어장', s); } else h1.textContent = name + ' 단어장';
  document.title = name + ' 단어장: 단어 ' + n + '개, 무료 | Moonlight English';
  const lead = put('.book-head .lead', classic ? '원작에서 고른 단어 ' + n + '개입니다. 단어마다 한글 뜻과 그 단어가 나온 문장이 있습니다.' : '책을 읽는 순서대로 묶은 단어 ' + n + '개입니다. 단어마다 한글 뜻과 예문이 있습니다.');
  if (middle) lead.append(' ', el('strong', '중학생 이상에게 권합니다.'));
  put('[data-print]', '인쇄하기'); put('.acts .alt', classic ? '원작 무료로 읽기 (영어)' : '영한 PDF 받기'); put('.book-head .save', 'Pinterest에 저장');
  put('.offer h2', '책 전체를 다루는 워크북'); put('.offer .btn', 'TPT에서 워크북 보기 (영어)'); $('.offer .plain')?.remove();
  put('.lists h2', classic ? '다른 작품' : '같은 시리즈 단어장');
  const crumb = $('.crumbs'), home = el('a', '한국어 안내'); home.href = root + 'ko/'; crumb.replaceChildren(home);
  const nav = $('.top nav'), all = el('a', '전체 작품'), more = el('a', '챕터북 단어장'); all.href = root + 'ko/#all'; more.href = root + 'ko/#more'; nav.replaceChildren(all, more); nav.ariaLabel = '주요 메뉴';
  $('.brand').href = root + 'ko/';
  const lang = put('.lang', 'English'); lang.href = './'; lang.lang = 'en';
  for (const a of document.querySelectorAll('.lists .books a')) { a.search = '?lang=ko'; const b = a.querySelector('b'), i = a.querySelector('i'); if (b.dataset.ko) b.textContent = b.dataset.ko; i.textContent = '단어 ' + parseInt(i.textContent) + '개'; }
  for (const dl of words.querySelectorAll('dl')) dl.lang = 'en';
  for (const s of words.querySelectorAll('dt small')) { s.textContent = s.textContent.split(', ').map(p => POS[p] ?? p).join(', '); s.lang = 'ko'; }
  const quiz = $('#quiz');
  if (quiz) {
    const w = quiz.querySelector('[data-pick="1"]').textContent, out = quiz.querySelector('[role=status]');
    const mean = [...words.querySelectorAll('.word')].find(x => x.querySelector('dt').firstChild.textContent.trim() === w).querySelector('.ko').textContent;
    quiz.querySelector('h2').textContent = '‘' + mean + '’에 맞는 단어는?';
    out.dataset.right = '맞았습니다. ' + w + ': ' + mean; out.dataset.wrong = '아닙니다. 다시 고르거나 아래 목록에서 찾아보세요.';
  }
  const foot = $('.foot p'); foot.textContent = 'Moonlight English가 만든 비공식 학습 자료입니다. 작가나 출판사와 관련이 없으며, 책은 들어 있지 않습니다.' + (classic ? ' 예문은 미국에서 저작권이 만료된 원작에서 인용했습니다.' : ' 예문은 이 단어장을 위해 새로 썼습니다.');
  put('.foot a', 'TPT의 Moonlight English 상점 (영어)');
  words.classList.add('show-ko');
  const b = words.querySelector('[data-toggle=ko]'); b.textContent = '한글 뜻 숨기기'; b.setAttribute('aria-pressed', true);
  put('[data-toggle=quiz]', '뜻 가리기'); words.querySelector('.tools').ariaLabel = '단어장 보기 설정';
}

// Korean guide: search by Korean or English title, author, or word
const koq = $('#ko-q');
if (koq) {
  const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/[\s.,'’:;!?-]+/g, '');
  const groups = [...document.querySelectorAll('.ko-group')].map(g => ({g, li: [...g.querySelectorAll('li')]}));
  const run = () => {
    const q = flat(koq.value).replace(/단어장?$/, ''); let n = 0;
    for (const {g, li} of groups) { let shown = 0; for (const x of li) { const ok = !q || x.dataset.find.includes(q); x.hidden = !ok; shown += ok; } g.hidden = !shown; n += shown; }
    document.body.classList.toggle('searching', !!q);
    $('#ko-count').textContent = q ? (n ? n + '편을 찾았습니다.' : '') : '';
    $('#ko-none').hidden = n > 0;
  };
  koq.addEventListener('input', run);
  $('.find').addEventListener('submit', ev => { ev.preventDefault(); run(); if (koq.value) $('#all').scrollIntoView(); });
  run();
}
