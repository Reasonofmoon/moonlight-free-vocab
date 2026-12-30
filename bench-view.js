// The word bench: markup and quiz rules. No DOM here, so the build, the browser and the tests share one copy.
// A word is [word, pos, meaning, korean, sentence, markStart, markLength, also?]; also is {n, l: [[slug, title, section, index]]}.
export const MAX = 24;
export const esc = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const POS = {
  en: {noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', phrase: 'phrase'},
  ko: {noun: '명사', verb: '동사', adj: '형용사', adv: '부사', prep: '전치사', phrase: '구'}
};
export const pos = (p, lang = 'en') => p.split(', ').map(x => POS[lang][x] ?? x).join(', ');

export const LABEL = {
  en: {
    place: (s, i) => `Section ${s + 1}, word ${i + 1} of 8`, section: (n, t) => `Section ${n}: ${t}`, sections: 'Reading section',
    listen: 'Listen', hide: 'Hide meaning', show: 'Show meaning', koOn: 'Show Korean', koOff: 'Hide Korean', add: 'Add to sheet', remove: 'Remove word', prev: 'Previous word', next: 'Next word', also: 'Also in', more: n => ` and ${n} more`,
    sheet: 'Your sheet', words: n => `${n} word${n === 1 ? '' : 's'}`, empty: 'Pick words from any book. Print them as a list or a quiz with an answer key.', addAll: 'Add all 8 from this section', added: 'This section is added', full: `A sheet holds ${MAX} words. Remove some to add more.`, rest: n => `Add ${n} more from this section`,
    as: 'Print as', kinds: {list: 'Word list', match: 'Matching quiz', blank: 'Fill in the blank'}, make: 'Make the sheet', clear: 'Clear', removeOne: w => `Remove ${w}`, bar: n => `${n} word${n === 1 ? '' : 's'} on your sheet`,
    offer: 'Teaching the whole book?', offerBtn: 'See the workbook on TPT', all: b => `See all 64 words in ${b}`, book: 'Book',
    preview: 'Print preview', print: 'Print', close: 'Close', name: 'Name', doMatch: 'Match each word to its meaning.', doBlank: 'Use a word from the box to finish each sentence. The meaning is in parentheses.', doList: 'Word list', key: 'Answer key', many: n => `Words from ${n} books`,
    skipped: (a, b) => `${a} is left out because it means the same as ${b}.`, foot: 'Free word lists from Moonlight English: devlog.moonlang.com/moonlight-free-vocab. Unofficial study aid.', failed: 'That list did not load. Open the book page instead.'
  },
  ko: {
    place: (s, i) => `${s + 1}구간, 8개 중 ${i + 1}번째 단어`, section: (n, t) => `${n}구간: ${t}`, sections: '읽기 구간',
    listen: '발음 듣기', hide: '뜻 가리기', show: '뜻 보기', koOn: '한글 뜻 보기', koOff: '한글 뜻 숨기기', add: '문제지에 넣기', remove: '문제지에서 빼기', prev: '이전 단어', next: '다음 단어', also: '이 단어가 나오는 다른 책:', more: n => ` 외 ${n}권`,
    sheet: '내 문제지', words: n => `단어 ${n}개`, empty: '여러 책에서 단어를 골라 단어장이나 시험지로 인쇄하세요. 시험지에는 정답이 붙습니다.', addAll: '이 구간 8개 모두 넣기', added: '이 구간을 모두 넣었습니다', full: `한 장에 ${MAX}개까지 넣을 수 있습니다. 더 넣으려면 몇 개를 빼 주세요.`, rest: n => `이 구간에서 ${n}개 더 넣기`,
    as: '인쇄 형식', kinds: {list: '단어장', match: '뜻 짝 맞추기', blank: '빈칸 채우기'}, make: '문제지 만들기', clear: '모두 빼기', removeOne: w => `${w} 빼기`, bar: n => `문제지에 단어 ${n}개`,
    offer: '책 전체를 다루는 워크북', offerBtn: 'TPT에서 워크북 보기 (영어)', all: b => `${b} 단어 64개 모두 보기`, book: '책',
    preview: '인쇄 미리보기', print: '인쇄하기', close: '닫기', name: '이름', doMatch: '단어와 뜻을 알맞게 짝지으세요.', doBlank: '상자에서 단어를 골라 문장을 완성하세요. 괄호 안은 단어의 뜻입니다.', doList: '단어장', key: '정답', many: n => `책 ${n}권에서 고른 단어`,
    skipped: (a, b) => `${a}: ${b}와 뜻이 같아 이 시험지에서 뺐습니다.`, foot: 'Moonlight English 무료 단어장: devlog.moonlang.com/moonlight-free-vocab. 비공식 학습 자료입니다.', failed: '단어를 불러오지 못했습니다. 책 페이지에서 열어 주세요.'
  }
};

/** Where to put the marker: the exact word first, then a changed ending (grumble, grumbled). */
export function findWord(sentence, word) {
  const safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), stem = word.slice(0, Math.max(3, word.length - 3));
  const m = new RegExp(`(?<![\\w’'])${safe(word)}(?![\\w])`, 'i').exec(sentence) ?? new RegExp(`(?<![\\w’'])${safe(stem)}[\\w'’]*`, 'i').exec(sentence);
  return m ? [m.index, m[0].length] : null;
}
export const marked = w => esc(w[4].slice(0, w[5])) + '<mark>' + esc(w[4].slice(w[5], w[5] + w[6])) + '</mark>' + esc(w[4].slice(w[5] + w[6]));
export const form = w => w[4].slice(w[5], w[5] + w[6]);
/** Blanks every copy of the marked form, so "louder and louder" does not give the answer. */
export function blanked(w) {
  const f = form(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return w[4].split(new RegExp(`(?<![\\w’'])${f}(?![\\w])`, 'i')).map(esc).join('<span class="gap"></span>');
}

/** Two words that share a meaning cannot both be on one quiz: there would be two right answers. */
const sense = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\b(extremely|really)\b/g, 'very').replace(/\b(very )+/g, 'very ').trim();
export function quizWords(words, lang = 'en') {
  const seen = new Map(), use = [], skipped = [];
  for (const w of words) {
    const keys = lang === 'ko' ? [...w[3].split(','), w[3]].map(sense) : [sense(w[2])];
    const hit = keys.map(k => seen.get(k)).find(Boolean);
    if (hit) { skipped.push([w[0], hit]); continue; }
    for (const k of keys) seen.set(k, w[0]);
    use.push(w);
  }
  return {use, skipped};
}

export function shuffle(list, seed = 7) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; const j = Math.floor(seed / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4ZM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/></svg>';

/** st: {s, w, hide, ko}. has(word) tells if a word is on the sheet. page: address of the book's own page. */
export function indexHtml(book, st, has, lang, page = '') {
  const t = LABEL[lang], sec = book.c[st.s];
  return `<nav class="secs" aria-label="${t.sections}">${book.c.map((c, i) => `<a href="${page}#s-${i + 1}" data-sec="${i}"${i === st.s ? ' aria-current="true"' : ''} aria-label="${esc(t.section(i + 1, lang === 'ko' ? c.k : c.t))}">${i + 1}</a>`).join('')}</nav>
<p class="sec-name">${esc(lang === 'ko' ? sec.k : sec.t)}</p>
<ol class="rows">${sec.w.map((w, i) => `<li><button type="button" data-w="${i}"${i === st.w ? ' aria-current="true"' : ''}><span lang="en"${has(w[0]) ? ' class="in"' : ''}>${esc(w[0])}</span><small>${esc(pos(w[1], lang))}</small></button></li>`).join('')}</ol>`;
}

export function wordHtml(book, st, has, lang, root = '') {
  const t = LABEL[lang], w = book.c[st.s].w[st.w], also = w[7];
  return `<div class="where"><span>${t.place(st.s, st.w)}</span><span>${esc(pos(w[1], lang))}</span></div>
<p class="big" lang="en" style="--n:${Math.max(6, w[0].length)}">${esc(w[0])}</p>
<div class="bench-acts"><button type="button" class="btn" data-act="say">${SPEAKER}${t.listen}</button><button type="button" class="btn" data-act="hide" aria-pressed="${!!st.hide}">${st.hide ? t.show : t.hide}</button><button type="button" class="btn" data-act="ko" aria-pressed="${!!st.ko}">${st.ko ? t.koOff : t.koOn}</button><button type="button" class="btn main" data-act="add">${has(w[0]) ? t.remove : t.add}</button></div>
<div class="mean${st.hide ? ' veil' : ''}"${st.hide ? ' aria-hidden="true"' : ''}><p lang="en">${esc(w[2])}</p>${st.ko ? `<p class="kr" lang="ko">${esc(w[3])}</p>` : ''}</div>
<p class="sent" lang="en">${marked(w)}</p>
${also ? `<p class="also-in">${t.also} ${also.l.map(([slug, title, s, i]) => `<a href="${root}words/${slug}/${lang === 'ko' ? '?lang=ko' : ''}#w-${s + 1}-${i + 1}">${esc(title)}</a>`).join(', ')}${also.n > also.l.length ? t.more(also.n - also.l.length) : ''}</p>` : ''}
<div class="step"><button type="button" data-act="prev">${t.prev}</button><button type="button" data-act="next">${t.next}</button></div>`;
}

export function sheetHtml(sheet, book, st, kind, lang) {
  const t = LABEL[lang], n = sheet.length, on = new Set(sheet.map(x => x.w[0].toLowerCase()));
  const left = book.c[st.s].w.filter(w => !on.has(w[0].toLowerCase())).length, room = MAX - n;
  return `<h2>${t.sheet}${n ? `<span>${t.words(n)}</span>` : ''}</h2>
${n ? `<div class="chips">${sheet.map(({w}) => `<button type="button" lang="en" data-rm="${esc(w[0])}" aria-label="${esc(t.removeOne(w[0]))}">${esc(w[0])}</button>`).join('')}</div>` : `<p class="hint">${t.empty}</p>`}
<button type="button" class="btn" data-act="section"${!left || room < 1 ? ' disabled' : ''}>${!left ? t.added : left > room && room > 0 ? t.rest(room) : left < 8 ? t.rest(left) : t.addAll}</button>${room < 1 && left ? `<p class="hint">${t.full}</p>` : ''}
<fieldset><legend>${t.as}</legend>${['list', 'match', 'blank'].map(k => `<label><input type="radio" name="kind" value="${k}"${kind === k ? ' checked' : ''}>${t.kinds[k]}</label>`).join('')}</fieldset>
<button type="button" class="btn main" data-act="sheet"${n ? '' : ' disabled'}>${t.make}</button>${n ? `<button type="button" class="clear" data-act="clear">${t.clear}</button>` : ''}`;
}

export function offerHtml(book, lang) {
  const o = book.o, t = LABEL[lang];
  return o ? `${o.img ? `<img src="${esc(o.img)}" alt="${esc(o.alt)}" width="300" height="300" loading="lazy" data-pin-nopin="true">` : ''}<div><h2>${t.offer}</h2><p lang="en">${esc(o.t)}</p></div><a class="btn" href="${esc(o.u)}" rel="noopener">${t.offerBtn}</a>` : '';
}

/** sheet: [{w, b}] with b the book title. Returns {html, skipped}. */
export function pagesHtml(sheet, kind, lang = 'en') {
  const t = LABEL[lang], titles = [...new Set(sheet.map(x => x.b))], name = titles.length < 4 ? titles.join(', ') : t.many(titles.length);
  const all = sheet.map(x => x.w), {use, skipped} = kind === 'list' ? {use: all, skipped: []} : quizWords(all, lang);
  const mean = w => lang === 'ko' ? w[3] : w[2], letter = i => String.fromCharCode(65 + i), ids = use.map((_, i) => i);
  const head = (what, who = true) => `<header><div><h3 lang="en">${esc(name)}</h3><p>${what}</p></div>${who ? `<p class="who">${t.name} <span></span></p>` : ''}</header>`;
  const foot = `<p class="credit">${t.foot}</p>`, page = (s, cls = '') => `<section class="page${use.length > 16 ? ' tight' : ''}${cls}">${s}</section>`;
  let html = '';
  if (kind === 'list') html = page(`${head(t.doList)}<table>${use.map(w => `<tr><th scope="row" lang="en">${esc(w[0])}</th><td>${lang === 'ko' ? `<b>${esc(w[3])}</b><br>` : ''}<span lang="en">${esc(w[2])}</span></td><td lang="en">${esc(w[4])}</td></tr>`).join('')}</table>${foot}`);
  if (kind === 'match') {
    const order = shuffle(ids);
    html = page(`${head(t.doMatch)}<div class="match">${use.map((w, i) => `<p lang="en"><span class="line"></span>${i + 1}. <b>${esc(w[0])}</b></p><p>${letter(i)}. ${esc(mean(use[order[i]]))}</p>`).join('')}</div>${foot}`)
      + page(`${head(t.key, false)}<ol class="key">${use.map((w, i) => `<li><span lang="en">${esc(w[0])}</span>: ${letter(order.indexOf(i))}</li>`).join('')}</ol>`, ' answers');
  }
  if (kind === 'blank') {
    const order = shuffle(ids, 3);
    html = page(`${head(t.doBlank)}<p class="bank" lang="en">${shuffle(use.map(form), 11).map(x => `<b>${esc(x.toLowerCase())}</b>`).join('')}</p><ol class="blank">${order.map(i => `<li><span lang="en">${blanked(use[i])}</span> <i>(${esc(mean(use[i]))})</i></li>`).join('')}</ol>${foot}`)
      + page(`${head(t.key, false)}<ol class="key">${order.map(i => `<li lang="en">${esc(form(use[i]).toLowerCase())}</li>`).join('')}</ol>`, ' answers');
  }
  return {html, skipped};
}
