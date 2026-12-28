'use strict';
const KEY = 'a1kurs.v1';
const EXAM_LEN = 5, PASS = 3, REVIEW_LEN = 10;
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Kısaltmalar uzun biçimle aynı sayılır: I'm = I am */
const norm = s => s.toLocaleLowerCase('en').replace(/[’']/g, "'").replace(/[.,!?]/g, '')
  .replace(/\bi'm\b/g, 'i am').replace(/\b(what|it|he|she|that)'s\b/g, '$1 is').replace(/\b(you|we|they)'re\b/g, '$1 are')
  .replace(/\bisn't\b/g, 'is not').replace(/\baren't\b/g, 'are not').replace(/\bdon't\b/g, 'do not').replace(/\bdoesn't\b/g, 'does not')
  .replace(/\s+/g, ' ').trim();

/* ---------- Kayıt ---------- */
const DEFAULTS = { best: {}, seen: { 1: true }, stats: {}, hard: {}, notes: {}, history: [], streak: 0, lastDay: '', theme: '', untimed: false,
  silent: false, accent: 'en-US', srs: {}, reports: [], notify: { on: false, times: ['19:00'], day: '', sent: [] } };
let S = load();
function load() {
  try { return Object.assign(structuredClone(DEFAULTS), JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch (e) { return structuredClone(DEFAULTS); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('İlerleme kaydedilemedi. Gizli sekmede olabilirsin.'); }
}

/* ---------- Yardımcılar ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }
const dayStr = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };
function markActivity() {
  const today = dayStr(new Date());
  if (S.lastDay !== today) { S.streak = S.lastDay === yesterday() ? S.streak + 1 : 1; S.lastDay = today; save(); }
  showStreak();
}
function showStreak() {
  const alive = S.lastDay === dayStr(new Date()) || S.lastDay === yesterday();
  $('#streak').textContent = '🔥 ' + (alive ? S.streak : 0) + ' gün';
}
function applyTheme() {
  const t = S.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t;
}
const unlocked = id => id === 1 || (S.best[id - 1] || 0) >= PASS;
const starsFor = c => c >= 5 ? 3 : c === 4 ? 2 : c >= PASS ? 1 : 0;
const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);

/* ---------- Ses ---------- */
const synth = window.speechSynthesis;
let voice = null;
function pickVoice() {
  if (!synth) return;
  const en = synth.getVoices().filter(v => /^en[-_]/i.test(v.lang));
  const match = en.filter(v => v.lang.replace('_', '-') === S.accent);
  voice = match.find(v => v.localService) || match[0] || en.find(v => v.localService) || en[0] || null;
}
if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
function speak(text, rate) {
  if (S.silent) return;
  if (!synth) return toast('Bu tarayıcı sesli okumayı desteklemiyor.');
  if (!voice) pickVoice();
  if (!voice && synth.getVoices().length) toast('İngilizce ses bulunamadı. Cihaz ayarlarından İngilizce ses paketi yükle.');
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = voice ? voice.lang : S.accent;
  if (voice) u.voice = voice;
  u.rate = rate;
  synth.speak(u);
}
const sayBtns = t => `<button class="say" data-say="${esc(t)}" data-rate="1">🔊 Dinle</button><button class="say" data-say="${esc(t)}" data-rate="0.65">🐢 Yavaş Dinle</button>`;

/* ---------- Soru havuzu ---------- */
const LIMITS = { word: 14, listen: 15, sent: 23, build: 40 };
function buildQ(L, row) {
  const [tr, en, topic, alts, extra] = row;
  return { id: `${L.id}|build|${en}`, lesson: L.id, type: 'build', topic, q: tr, answer: en, alts: alts || [], extra: extra || [], limit: LIMITS.build + (en.split(' ').length > 6 ? 5 : 0), why: 'Doğru cümle: ' + en };
}
function pool(L) {
  const list = L.quiz.map(r => ({ id: `${L.id}|q|${r[1]}|${r[2]}`, lesson: L.id, type: r[0] === 'w' ? 'word' : 'sent', q: r[1], answer: r[2], options: r.slice(2, 6), topic: r[6], why: r[7], limit: r[0] === 'w' ? LIMITS.word : LIMITS.sent }));
  const others = (w, i) => shuffle(L.words.filter(x => x[2] !== w[2])).slice(0, 3).map(x => x[i]);
  L.words.forEach(w => {
    const base = { lesson: L.id, type: 'word', topic: 'Kelime bilgisi', word: w[0], limit: LIMITS.word, why: `${w[0]} = ${w[2]}` };
    list.push({ ...base, id: `${L.id}|en-tr|${w[0]}`, q: `“${w[0]}” ne demek?`, answer: w[2], options: [w[2], ...others(w, 2)] });
    list.push({ ...base, id: `${L.id}|tr-en|${w[0]}`, q: `“${w[2]}” İngilizcede hangisi?`, answer: w[0], options: [w[0], ...others(w, 0)] });
    if (synth && voice && !S.silent) list.push({ ...base, type: 'listen', topic: 'Dinleme', id: `${L.id}|listen|${w[0]}`, q: 'Dinlediğin hangisi?', say: w[0], answer: w[0], options: [w[0], ...others(w, 0)], limit: LIMITS.listen });
  });
  return list.concat(L.exam.map(r => buildQ(L, r)));
}
/* Sınav: 2 kelime/dinleme + 2 cümle + 1 cümle kurma */
function examQuestions(L) {
  const p = pool(L);
  const take = (f, n) => shuffle(p.filter(f)).slice(0, n);
  return shuffle([...take(q => q.type === 'word' || q.type === 'listen', 2), ...take(q => q.type === 'sent', 2), ...take(q => q.type === 'build', 1)]);
}
const reviewLessons = () => LESSONS.filter(L => unlocked(L.id) && (S.seen[L.id] || S.best[L.id] !== undefined));
/* Önce yanlışlar, sonra yavaş cevaplananlar, sonra hiç sorulmayanlar */
function priority(q) {
  const s = S.stats[q.id];
  if (q.word && isDue(q.word)) return 20 - S.srs[q.word].box + Math.random();
  if (!s) return 1 + Math.random();
  if (s.wrong > 0) return 10 + s.wrong + Math.random();
  if (s.slow) return 5 + Math.random();
  return Math.random();
}
function reviewQuestions() {
  const all = reviewLessons().flatMap(pool).map(q => ({ q, p: priority(q) })).sort((a, b) => b.p - a.p);
  const out = [], used = new Set();
  let builds = 0;
  for (const { q } of all) {
    const k = q.word || q.id;
    if (used.has(k) || (q.type === 'build' && builds >= 3)) continue;
    if (q.type === 'build') builds++;
    used.add(k); out.push(q);
    if (out.length === REVIEW_LEN) break;
  }
  return shuffle(out);
}

/* ---------- Cümle kurma bileşeni ---------- */
function builder(box, answer, extra, onChange) {
  const bank = shuffle([...answer.split(' '), ...extra].map((w, i) => ({ w, i })));
  const picked = [];
  let locked = false;
  function draw() {
    box.innerHTML = `<div class="zone" aria-label="Cümlen">${picked.map((t, k) => `<button class="chip pri" data-out="${k}">${esc(t.w)}</button>`).join('') || '<span class="mu">Kelimelere sırayla dokun</span>'}</div>
      <div class="row">${bank.map((t, k) => `<button class="chip" data-in="${k}" ${picked.includes(t) ? 'disabled' : ''}>${esc(t.w)}</button>`).join('')}</div>`;
  }
  box.onclick = e => {
    const b = e.target.closest('button');
    if (!b || locked) return;
    if (b.dataset.in !== undefined) picked.push(bank[+b.dataset.in]);
    else if (b.dataset.out !== undefined) picked.splice(+b.dataset.out, 1);
    draw(); onChange(picked.length);
  };
  draw();
  return { text: () => picked.map(t => t.w).join(' '), lock: () => { locked = true; box.querySelectorAll('button').forEach(b => b.disabled = true); } };
}
const isRight = (given, q) => [q.answer, ...(q.alts || [])].some(a => norm(a) === norm(given));

/* ---------- Sınav / tekrar motoru ---------- */
let quiz = null, timer = null;
function stopQuiz() { clearInterval(timer); timer = null; quiz = null; }
function startQuiz(questions, lesson) {
  stopQuiz();
  quiz = { list: questions, i: 0, results: [], lesson };
  showQuestion();
}
function showQuestion() {
  const Q = quiz, q = Q.list[Q.i];
  Q.answered = false; Q.paused = false; Q.used = 0; Q.last = performance.now();
  app.innerHTML = `<div id="qwrap">
    <div class="row"><b>${Q.lesson ? 'Mini Sınav · Ders ' + Q.lesson : 'Genel Tekrar / Deneme'}</b><span class="sp"></span><span>Soru ${Q.i + 1}/${Q.list.length}</span></div>
    <div class="row" style="margin:8px 0"><span id="time" class="mu"></span><span class="sp"></span>
      <button id="pause">⏸ Duraklat</button><button id="untimed" aria-pressed="${S.untimed}">${S.untimed ? '⏱ Süreliye geç' : '∞ Süresiz mod'}</button></div>
    <div class="bar" id="bar"><i style="width:100%"></i></div>
    <div id="pmsg" class="card" hidden>Duraklatıldı. Devam etmek için “Devam”a bas.</div>
    <div class="card qbody">
      <div class="mu">${{ word: 'Kelime', listen: 'Dinleme', sent: 'Cümle', build: 'Cümleyi İngilizce kur' }[q.type]}</div>
      <h2>${esc(q.q)}</h2>
      ${q.say ? `<div class="row">${sayBtns(q.say)}</div>` : ''}
      <div id="ans"></div>
      <div id="fb" aria-live="polite"></div>
    </div></div>`;
  if (q.type === 'build') {
    $('#ans').innerHTML = '<div id="bld"></div><button class="pri wide" id="check" disabled>Kontrol Et</button>';
    const b = builder($('#bld'), q.answer, q.extra, n => $('#check').disabled = !n);
    Q.builder = b;
    $('#check').onclick = () => answer(b.text());
  } else {
    $('#ans').innerHTML = shuffle(q.options).map(o => `<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('');
    $('#ans').onclick = e => { const b = e.target.closest('.opt'); if (b) answer(b.dataset.v, b); };
  }
  $('#pause').onclick = () => {
    if (Q.answered) return;
    tick();
    Q.paused = !Q.paused; Q.last = performance.now();
    $('#qwrap').classList.toggle('paused', Q.paused);
    $('#pmsg').hidden = !Q.paused;
    $('#pause').textContent = Q.paused ? '▶ Devam' : '⏸ Duraklat';
  };
  $('#untimed').onclick = () => {
    S.untimed = !S.untimed; save();
    $('#untimed').textContent = S.untimed ? '⏱ Süreliye geç' : '∞ Süresiz mod';
    $('#untimed').setAttribute('aria-pressed', S.untimed);
    if (!S.untimed) { Q.used = 0; Q.last = performance.now(); }
    tick();
  };
  clearInterval(timer);
  timer = setInterval(tick, 200);
  tick();
  if (q.say) speak(q.say, 1);
  window.scrollTo(0, 0);
}
function tick() {
  const Q = quiz;
  if (!Q || Q.answered) return;
  const q = Q.list[Q.i], now = performance.now();
  if (!Q.paused) Q.used += (now - Q.last) / 1000;
  Q.last = now;
  const left = Math.max(0, q.limit - Q.used);
  $('#time').textContent = S.untimed ? '∞ Süresiz' : `⏳ ${Math.ceil(left)} sn`;
  $('#bar').firstElementChild.style.width = (S.untimed ? 100 : left / q.limit * 100) + '%';
  $('#bar').classList.toggle('low', !S.untimed && left <= 5);
  if (!S.untimed && left <= 0) answer(null);
}
function answer(given, btn) {
  const Q = quiz;
  if (!Q || Q.answered || Q.paused) return;
  Q.answered = true;
  clearInterval(timer);
  const q = Q.list[Q.i];
  const ok = given !== null && isRight(given, q);
  const slow = Q.used > q.limit * 0.65;
  const st = S.stats[q.id] || { wrong: 0, slow: false };
  if (ok) { st.wrong = Math.max(0, st.wrong - 1); st.slow = slow; }
  else { st.wrong = Math.min(5, st.wrong + 1); if (q.word) S.hard[q.word] = true; }
  S.stats[q.id] = st;
  if (q.word) srsGrade(q.word, ok, slow);
  Q.results.push({ q, ok, slow, given });
  markActivity(); save();
  if (q.type === 'build') { Q.builder.lock(); $('#check').hidden = true; }
  else {
    $('#ans').querySelectorAll('.opt').forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); });
    if (btn && !ok) btn.classList.add('wrong');
  }
  $('#pause').disabled = true;
  const last = Q.i === Q.list.length - 1;
  $('#fb').innerHTML = `<div class="fb ${ok ? 'right' : 'wrong'}"><b>${ok ? '✅ Doğru!' : given === null ? '⌛ Süre doldu' : '❌ Yanlış'}</b><br>${esc(q.why)}</div>
    ${q.type === 'build' || q.say ? `<div class="row" style="margin-top:8px">${sayBtns(q.say || q.answer)}</div>` : ''}
    <button class="pri wide" id="next">${last ? 'Karneyi Gör' : 'Sonraki Soru'}</button>`;
  $('#next').onclick = () => { if (last) return finishQuiz(); Q.i++; showQuestion(); };
}
function finishQuiz() {
  const { results, lesson } = quiz;
  const correct = results.filter(r => r.ok).length, total = results.length;
  const score = Math.round(correct / total * 100);
  const passed = lesson ? correct >= PASS : score >= 60;
  const letter = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';
  const stars = lesson ? starsFor(correct) : score >= 90 ? 3 : score >= 75 ? 2 : score >= 60 ? 1 : 0;
  const wrongTopics = {};
  results.filter(r => !r.ok).forEach(r => { const k = `Ders ${r.q.lesson}: ${r.q.topic}`; wrongTopics[k] = (wrongTopics[k] || 0) + 1; });
  const slowCount = results.filter(r => r.ok && r.slow).length;
  const topics = Object.keys(wrongTopics).sort((a, b) => wrongTopics[b] - wrongTopics[a]);
  let comment = score === 100 ? 'Harika, hiç hatan yok!' : score >= 80 ? 'Çok iyi gidiyorsun. Küçük bir eksik kalmış.' : passed ? 'Geçtin, ama temeli sağlamlaştırmak için bir tekrar iyi olur.' : 'Sorun değil, öğrenme böyle olur. Anlatımı bir daha oku, diyaloğu dinle ve tekrar dene.';
  if (topics.length) comment += ` En çok şuraya çalış: ${topics[0]}.`;
  if (slowCount) comment += ` ${slowCount} soruda doğru cevapladın ama yavaştın; bunlar Genel Tekrar’da yine karşına çıkacak.`;
  if (lesson) S.best[lesson] = Math.max(S.best[lesson] || 0, correct);
  S.history.unshift({ d: new Date().toLocaleDateString('tr-TR'), t: lesson ? 'Ders ' + lesson : 'Genel Tekrar', s: score, l: letter });
  S.history = S.history.slice(0, 30);
  save();
  const next = lesson && LESSONS[lesson];
  stopQuiz();
  app.innerHTML = `<div class="card" style="text-align:center">
      <div class="mu">Karne</div><div class="score">${score}</div>
      <div class="stars" style="font-size:28px">${starStr(stars)}</div>
      <h2>Harf notu: ${letter} · ${passed ? 'Geçti ✅' : 'Tekrar Gerekli 🔁'}</h2>
      <div>${correct}/${total} doğru</div></div>
    <div class="card"><h3>👩‍🏫 Öğretmen değerlendirmesi</h3><p>${esc(comment)}</p>
      ${topics.length ? '<b>Hata yaptığın konular</b><ul>' + topics.map(t => `<li>${esc(t)} (${wrongTopics[t]})</li>`).join('') + '</ul>' : ''}
      ${results.filter(r => !r.ok).map(r => `<p class="mu">• ${esc(r.q.q)}<br>Doğrusu: <b>${esc(r.q.answer)}</b></p>`).join('')}
    </div>
    ${lesson && passed && next ? `<a class="btn pri wide" href="#lesson/${next.id}/0">Sonraki ders: ${esc(next.title)} →</a>` : ''}
    <button class="wide" id="again">Yeniden dene</button>
    <a class="btn wide" href="#home">Ders haritası</a>`;
  $('#again').onclick = () => startQuiz(lesson ? examQuestions(LESSONS[lesson - 1]) : reviewQuestions(), lesson);
  window.scrollTo(0, 0);
}

/* ---------- Ekranlar ---------- */
function viewHome() {
  const done = LESSONS.filter(L => (S.best[L.id] || 0) >= PASS).length;
  app.innerHTML = `<h1>Ders Haritası</h1><p class="mu">${done}/${LESSONS.length} ders tamamlandı</p>
    <div class="bar"><i style="width:${done / LESSONS.length * 100}%"></i></div>` +
    LESSONS.map(L => {
      const open = unlocked(L.id);
      const inner = `<div class="ic">${open ? L.icon : '🔒'}</div><div class="sp"><h3>${L.id}. ${esc(L.title)}</h3><div class="mu">${esc(open ? L.desc : `Açmak için Ders ${L.id - 1} sınavında en az ${PASS} doğru yap`)}</div><div class="stars">${starStr(starsFor(S.best[L.id] || 0))}</div></div>`;
      return open ? `<a class="card lesson" href="#lesson/${L.id}/0">${inner}</a>` : `<div class="card lesson locked">${inner}</div>`;
    }).join('');
}
function teacherPrompt(L) {
  const hard = L.words.filter(w => S.hard[w[0]]).map(w => w[0]);
  return `Sen sabırlı bir A1 İngilizce öğretmenisin. Ben sıfırdan başlayan bir Türk öğrenciyim.
Bugünkü ders: ${L.title}.
Bu dersin kelimeleri: ${L.words.map(w => w[0]).join(', ')}.
Konular: ${L.notes.map(n => n.h).join(', ')}.${hard.length ? '\nZorlandığım kelimeler: ' + hard.join(', ') + '.' : ''}
Kurallar:
1) Her seferinde yalnızca TEK kısa soru sor veya tek bir diyalog satırı söyle, sonra cevabımı bekle.
2) Yalnızca A1 seviyesinde ve bu dersin konusunda kal.
3) Hata yaparsam Türkçe ve kısaca açıkla, doğrusunu yaz, bana tekrar ettir.
4) İngilizce cümlelerin altına Türkçe anlamını yaz.
Şimdi kısa bir selam ver ve ilk soruyu sor.`;
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch (e) {
    const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
    a.remove(); return ok;
  }
}
const hardBtn = w => `<button class="say ${S.hard[w] ? 'hard' : ''}" data-hard="${esc(w)}" aria-pressed="${!!S.hard[w]}">${S.hard[w] ? '★ Zorlanıyorum' : '☆ Zor olarak işaretle'}</button>`;
const wordCard = w => `<div class="card word"><div class="en">${esc(w[0])}</div><div class="ok-read">okunuşu: ${esc(w[1])}</div><div>${esc(w[2])}</div><div class="row">${sayBtns(w[0])}${hardBtn(w[0])}</div></div>`;

function viewLesson(id, step) {
  const L = LESSONS[id - 1];
  if (!L || !unlocked(id)) { location.hash = '#home'; return; }
  if (!S.seen[id]) { S.seen[id] = true; save(); }
  app.innerHTML = `<h1>${L.icon} ${esc(L.title)}</h1>
    <div class="steps">${['1 Anlatım', '2 Diyalog', '3 Alıştırma', '4 Sınav'].map((n, i) => `<a href="#lesson/${id}/${i}" class="${i === step ? 'on' : ''}">${n}</a>`).join('')}</div>
    <div id="body"></div>`;
  const body = $('#body');
  const nextBtn = () => `<a class="btn pri wide" href="#lesson/${id}/${step + 1}">Devam →</a>`;
  if (step === 0) {
    body.innerHTML = L.notes.map(n => `<div class="card"><h3>${n.h}</h3><div>${n.p}</div></div>`).join('') +
      '<h2>Kelimeler ve kalıplar</h2>' + L.words.map(wordCard).join('') +
      `<h2>Ders notlarım</h2><textarea id="note" placeholder="Kendi notunu yaz, otomatik kaydedilir">${esc(S.notes[id] || '')}</textarea>
      <button class="wide" id="prompt">📋 Öğretmen Promptu Kopyala</button>
      <p class="mu">Kopyalayıp Gemini veya Claude’a yapıştır ve bu dersi konuşarak çalış (internet gerekir).</p>` + nextBtn();
    $('#note').oninput = e => { S.notes[id] = e.target.value; save(); };
    $('#prompt').onclick = async () => {
      const t = teacherPrompt(L);
      if (await copyText(t)) toast('Prompt kopyalandı.');
      else { $('#prompt').insertAdjacentHTML('afterend', `<textarea readonly>${esc(t)}</textarea>`); toast('Otomatik kopyalanamadı; metni elle seç.'); }
    };
  } else if (step === 1) {
    body.innerHTML = `<div class="row voice-only"><button id="all">▶ Tümünü Dinle</button><button id="stop">⏹ Durdur</button></div>
      <div class="row" style="margin-top:8px"><button id="trt">Çeviriyi gizle</button><a class="btn voice-only" href="#dictation/${id}">✍️ Dinle & Yaz</a></div>
      <div id="dlg">${L.dialog.map((d, i) => `<div class="card bubble ${i % 2 ? 'r' : ''}"><div class="mu">${esc(d[0])}</div><div class="en">${esc(d[1])}</div><div class="ok-read silent-only">okunuşu: ${esc(DIALOG_SOUNDS[id - 1][i])}</div><div class="tr mu">${esc(d[2])}</div><div class="row">${sayBtns(d[1])}</div></div>`).join('')}</div>` + nextBtn();
    $('#trt').onclick = () => { const h = $('#dlg').classList.toggle('hide-tr'); $('#trt').textContent = h ? 'Çeviriyi göster' : 'Çeviriyi gizle'; };
    $('#stop').onclick = () => synth && synth.cancel();
    $('#all').onclick = () => {
      if (S.silent) return;
      if (!synth) return speak('', 1);
      synth.cancel();
      L.dialog.forEach(d => { const u = new SpeechSynthesisUtterance(d[1]); u.lang = voice ? voice.lang : S.accent; if (voice) u.voice = voice; synth.speak(u); });
    };
  } else if (step === 2) {
    let i = 0, right = 0;
    const run = () => {
      if (i >= L.practice.length) {
        body.innerHTML = `<div class="card"><h3>Alıştırma bitti 👏</h3><p>${right}/${L.practice.length} cümleyi ilk denemede kurdun.</p><button id="re">Tekrar yap</button></div>` + nextBtn();
        $('#re').onclick = () => { i = 0; right = 0; run(); };
        return;
      }
      const q = buildQ(L, L.practice[i]);
      let first = true;
      body.innerHTML = `<div class="card"><div class="mu">Cümle ${i + 1}/${L.practice.length} · Süre yok, rahatça dene</div><h2>${esc(q.q)}</h2><div id="bld"></div>
        <button class="pri wide" id="check" disabled>Kontrol Et</button><button class="wide" id="show">Cevabı göster</button><div id="fb" aria-live="polite"></div></div>`;
      const b = builder($('#bld'), q.answer, q.extra, n => { $('#check').disabled = !n; $('#fb').innerHTML = ''; });
      const finish = (cls, title) => {
        b.lock(); $('#check').hidden = $('#show').hidden = true;
        $('#fb').innerHTML = `<div class="fb ${cls}"><b>${title}</b><br>${esc(q.answer)}</div><div class="row" style="margin-top:8px">${sayBtns(q.answer)}</div><button class="pri wide" id="nx">Sonraki</button>`;
        $('#nx').onclick = () => { i++; run(); };
      };
      $('#check').onclick = () => {
        markActivity();
        if (isRight(b.text(), q)) { if (first) right++; return finish('right', '✅ Doğru!'); }
        first = false;
        const a = q.answer.split(' '), g = b.text().split(' ');
        let k = 0; while (k < g.length && norm(g[k] || '') === norm(a[k] || '')) k++;
        $('#fb').innerHTML = `<div class="fb wrong">❌ ${k + 1}. kelimeye tekrar bak.${k >= g.length ? ' Cümle eksik.' : ''} Konu: ${esc(q.topic)}. Yanlış kelimeye dokunup çıkarabilirsin.</div>`;
      };
      $('#show').onclick = () => { first = false; finish('wrong', 'Doğru cümle:'); };
    };
    run();
  } else {
    body.innerHTML = `<div class="card"><h3>Mini Sınav</h3><p>${EXAM_LEN} rastgele soru. En az <b>${PASS} doğru</b> yaparsan ${id < LESSONS.length ? 'sonraki dersin kilidi açılır' : 'kursu tamamlarsın'}.</p>
      <p class="mu">Kelime 14 sn · Dinleme 15 sn · Cümle 23 sn · Cümle kurma 40–45 sn. Sınavda duraklatabilir veya süresiz moda geçebilirsin.</p>
      <p>En iyi sonucun: ${S.best[id] === undefined ? '—' : S.best[id] + '/' + EXAM_LEN}</p><button class="pri wide" id="go">Sınava Başla</button></div>`;
    $('#go').onclick = () => startQuiz(examQuestions(L), id);
  }
}
function viewReview() {
  const ls = reviewLessons();
  const ids = new Set(ls.map(L => L.id));
  const vals = Object.entries(S.stats).filter(([k]) => ids.has(+k.split('|')[0])).map(e => e[1]);
  app.innerHTML = `<h1>Genel Tekrar / Deneme</h1><div class="card">
    <p>Kapsanan dersler: <b>${ls.map(L => L.id).join(', ')}</b></p>
    <p>Yanlış yaptığın soru: <b>${vals.filter(v => v.wrong > 0).length}</b> · Yavaş cevapladığın: <b>${vals.filter(v => !v.wrong && v.slow).length}</b></p>
    <p class="mu">${REVIEW_LEN} soruluk deneme. Yanlışlar ve yavaş cevaplananlar öncelikli gelir.</p>
    <button class="pri wide" id="go">Denemeye Başla</button></div>`;
  app.insertAdjacentHTML('beforeend', `<div class="card"><h3>📅 Aralıklı tekrar</h3><p>Bugün bekleyen kelime: <b>${dueWords().length}</b></p>
    <p class="mu">Bildiğin kelimeler giderek seyrek, yanlışların ertesi gün gelir.</p><a class="btn pri wide" href="#ask">Yazılı tekrar yap</a></div>
    <div class="card voice-only"><h3>✍️ Dinle & Yaz</h3><p class="mu">İsteğe bağlı, süresiz mini dikte.</p><a class="btn wide" href="#dictation">Dikteye başla</a></div>`);
  $('#go').onclick = () => startQuiz(reviewQuestions(), 0);
}
function viewWords() {
  let only = false;
  app.innerHTML = `<h1>Sesli Kelime Defteri</h1><input type="search" id="find" placeholder="İngilizce veya Türkçe ara" aria-label="Kelime ara">
    <div class="row" style="margin-top:8px"><button id="only" aria-pressed="false">★ Sadece zorlandıklarım</button></div>
    <p class="mu">Sınavda yanlış yaptığın kelimeler otomatik işaretlenir.</p><div id="list"></div>`;
  const draw = () => {
    const f = $('#find').value.toLocaleLowerCase('tr');
    const html = LESSONS.filter(L => unlocked(L.id)).map(L => {
      const ws = L.words.filter(w => (!only || S.hard[w[0]]) && (w[0].toLowerCase().includes(f.toLowerCase()) || w[2].toLocaleLowerCase('tr').includes(f)));
      return ws.length ? `<h2>Ders ${L.id}: ${esc(L.title)}</h2>` + ws.map(wordCard).join('') : '';
    }).join('');
    $('#list').innerHTML = html || '<div class="card mu">Burada henüz kelime yok.</div>';
  };
  $('#find').oninput = draw;
  $('#only').onclick = () => { only = !only; $('#only').setAttribute('aria-pressed', only); $('#only').classList.toggle('pri', only); draw(); };
  draw();
}
function viewReport() {
  app.innerHTML = `<h1>Karnem</h1>
    <div class="card">${LESSONS.map(L => `<div class="row"><span>${L.id}. ${esc(L.title)}</span><span class="sp"></span><span class="mu">${S.best[L.id] === undefined ? '—' : S.best[L.id] * 20 + ' puan'}</span><span class="stars">${starStr(starsFor(S.best[L.id] || 0))}</span></div>`).join('')}</div>
    <h2>Son sınavlar</h2><div class="card">${S.history.map(h => `<div class="row"><span>${esc(h.d)} · ${esc(h.t)}</span><span class="sp"></span><b>${+h.s} (${esc(h.l)})</b></div>`).join('') || '<span class="mu">Henüz sınav yok.</span>'}</div>
    <button class="wide" id="reset">İlerlemeyi sıfırla</button>`;
  $('#reset').insertAdjacentHTML('beforebegin', '<h2>Sohbet karneleri</h2>' + (S.reports.map(r => `<details class="card"><summary>${esc(r.d)}</summary>${reportHtml(r)}</details>`).join('') || '<div class="card mu">Henüz sohbet karnesi yok.</div>'));
  $('#reset').onclick = () => {
    if (!confirm('Tüm ilerleme, notlar ve yıldızlar silinsin mi?')) return;
    const { theme, silent, accent, notify } = S;
    S = Object.assign(structuredClone(DEFAULTS), { theme, silent, accent, notify }); save(); showStreak(); viewReport();
  };
}

/* ---------- Yönlendirme ---------- */
function route() {
  stopQuiz();
  leaveChat();
  if (synth) synth.cancel();
  const [page, a, b] = (location.hash.slice(1) || 'home').split('/');
  document.querySelectorAll('nav a').forEach(n => n.classList.toggle('on', n.dataset.tab === (page === 'lesson' ? 'home' : page)));
  if (page === 'lesson') viewLesson(+a, Math.min(3, Math.max(0, +b || 0)));
  else ({ review: viewReview, words: viewWords, report: viewReport, chat: viewChat, settings: viewSettings, ask: () => viewAsk(a), dictation: () => viewDictation(+a) }[page] || viewHome)();
  window.scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const say = e.target.closest('[data-say]');
  if (say) return speak(say.dataset.say, +say.dataset.rate);
  const hard = e.target.closest('[data-hard]');
  if (hard) {
    const w = hard.dataset.hard;
    if (S.hard[w]) delete S.hard[w]; else S.hard[w] = true;
    if (S.hard[w]) S.srs[w] = { box: 0, due: dayAfter(1) };
    save();
    hard.outerHTML = hardBtn(w);
  }
  /* Açık sekmenin bağlantısına basılınca da ekranı yenile (ör. sınavdan çıkış) */
  const link = e.target.closest('a[href^="#"]');
  if (link && link.getAttribute('href') === (location.hash || '#home')) route();
});
$('#themeBtn').onclick = () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };
window.addEventListener('hashchange', route);
applyTheme(); showStreak(); initV2(); route();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
