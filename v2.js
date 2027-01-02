'use strict';
/* Sürüm 2.0: sessiz mod, aralıklı tekrar (SRS), yazılı soru kutusu, dikte, sakin bildirimler.
   app.js'ten önce yüklenir; app.js yardımcılarını yalnızca çalışma anında kullanır. */
const VERSION = '2.0';

/* ---------- Diyalog okunuşları (sessiz modda gösterilir) ---------- */
const DIALOG_SOUNDS = [
  ['helóv, may neym iz ena', 'hay, ena. ay em ali', 'hau aar yuu, ali', 'ay em fayn, tenk yuu. end yuu', 'ay em gud. nays tu miit yuu', 'nays tu miit yuu tuu. gudbay', 'sii yuu'],
  ['hay, ver aar yuu from', 'ay em from törki. end yuu', 'ay em from ingılınd. hau old aar yuu', 'ay em nayntiin yiırz old', 'ay em tventi. aar yuu from ankara', 'nov, ay em from izmir'],
  ['aar yuu ı styuudınt', 'yes, ay em. aar yuu ı tiiçır', 'nov, ay em nat. ay em ı daktır', 'iz yor frend et vörk', 'nov, şii iz et hom. şii iz tayırd', 'vii aar hangri. aar yuu hangri', 'yes! dey aar hangri tuu'],
  ['vat iz dis', 'it iz ı kii', 'iz det yor beg', 'yes, it iz. dis iz may fon, tuu', 'iz det en epıl', 'nov, it izınt. it iz en orınc'],
  ['iz dis yor femıli', 'yes. dis iz may madır end dis iz may faadır', 'huu iz dı tool men', 'hii iz may bradır. hiz neym iz mert', 'end dı yang vumın', 'şii iz may sistır. hör kaar iz red', 'yuu hev ı byuutıfıl femıli'],
  ['vat taym duu yuu get ap', 'ay get ap et sevın ı klok', 'duu yuu hev brekfıst', 'yes, ay duu. den ay gov tu vörk et haaf paast eyt', 'daz yor sistır vörk', 'nov, şii dazınt. şii stadiz evri dey', 'vat taym iz it nau', 'it iz kvortır tu nayn. gudbay']
];

/* ---------- Tarih ve SRS ---------- */
const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function dayAfter(n) { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); }
const SRS_STEPS = [1, 3, 7, 14];
/* Doğru ve zamanı gelmişse aralık büyür; yanlışsa başa döner ve yarın gelir.
   Zamanı gelmeden yapılan doğru cevap aralığı büyütmez. */
function srsGrade(word, ok, slow) {
  const c = S.srs[word];
  if (!ok) S.srs[word] = { box: 0, due: dayAfter(1) };
  else if (!c) S.srs[word] = { box: 0, due: dayAfter(1) };
  else if (c.due <= isoDay()) {
    const box = Math.min(SRS_STEPS.length - 1, slow ? c.box : c.box + 1);
    S.srs[word] = { box, due: dayAfter(SRS_STEPS[box]) };
  }
}
const isDue = w => !!S.srs[w] && S.srs[w].due <= isoDay();
const openWords = () => [
  ...reviewLessons().flatMap(L => L.words.map((w, i) => ({ id: `w-${L.id}-${i}`, w }))),
  ...customEntries().filter(e => S.srs[e.en] || S.hard[e.en] || S.fav[e.en]).map(e => ({ id: 'd-' + encodeURIComponent(dkey(e.en)), w: [e.en, e.sound, e.tr] }))
];
/* Önce zamanı gelenler (en zayıf ve en eski önce) */
const dueWords = () => openWords().filter(x => isDue(x.w[0]))
  .sort((a, b) => S.srs[a.w[0]].box - S.srs[b.w[0]].box || S.srs[a.w[0]].due.localeCompare(S.srs[b.w[0]].due));

/* ---------- Yazılı soru kutusu (#ask/w-ders-sıra veya q-ders-sıra) ---------- */
const blanks = () => reviewLessons().flatMap(L => L.quiz.map((q, i) => ({ L, i, q })).filter(x => x.q[1].includes('___')));
function askItem(id) {
  if (String(id).startsWith('d-')) {
    let k = ''; try { k = decodeURIComponent(id.slice(2)); } catch (e) { return null; }
    const d = dict[k];
    return d ? { id, word: d.en, q: `“${d.tr}” İngilizcede nasıl yazılır?`, answer: d.en, hint: d.sound, say: d.en } : null;
  }
  const [kind, l, i] = (id || '').split('-');
  const L = LESSONS[l - 1];
  if (!L || !unlocked(L.id)) return null;
  if (kind === 'w' && L.words[i]) { const w = L.words[i]; return { id, word: w[0], q: `“${w[2]}” İngilizcede nasıl yazılır?`, answer: w[0], hint: w[1], say: w[0] }; }
  if (kind === 'q' && L.quiz[i]) { const q = L.quiz[i]; return { id, q: q[1] + ' (yalnızca eksik kelimeyi yaz)', answer: q[2], why: q[7] }; }
  return null;
}
function nextAskId(skip) {
  const due = dueWords().map(x => x.id).filter(id => id !== skip);
  if (due.length) return due[0];
  const b = blanks();
  if (b.length && Math.random() < 0.3) { const x = shuffle(b)[0]; return `q-${x.L.id}-${x.i}`; }
  const all = openWords();
  const fresh = all.filter(x => !S.srs[x.w[0]]);
  return shuffle(fresh.length ? fresh : all)[0].id;
}
const typed = (id, label) => `<input type="text" id="${id}" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="${label}" placeholder="${label}">`;
function viewAsk(id) {
  const it = askItem(id) || askItem(nextAskId());
  app.innerHTML = `<h1>Yazılı Soru</h1><p class="mu">Bugün tekrar bekleyen: ${dueWords().length} kelime</p>
    <form id="askf" class="card"><h2>${esc(it.q)}</h2>${typed('reply', 'İngilizce cevabın')}
    <button class="pri wide" id="ok">Kontrol Et</button><div id="fb" aria-live="polite"></div></form>
    <a class="btn wide" href="#home">Kapat</a>`;
  $('#reply').focus();
  let done = false;
  $('#askf').onsubmit = e => {
    e.preventDefault();
    if (done) { const n = '#ask/' + nextAskId(it.id); if (location.hash === n) route(); else location.hash = n; return; }
    if (!$('#reply').value.trim()) return;
    done = true;
    const ok = norm($('#reply').value) === norm(it.answer);
    if (it.word) { srsGrade(it.word, ok); if (!ok) S.hard[it.word] = true; }
    markActivity(); save();
    $('#reply').readOnly = true;
    $('#fb').innerHTML = `<div class="fb ${ok ? 'right' : 'wrong'}"><b>${ok ? '✅ Doğru!' : '❌ Doğrusu:'}</b> ${esc(it.answer)}
      ${it.hint ? `<br>okunuşu: ${esc(it.hint)}` : ''}${it.why ? `<br>${esc(it.why)}` : ''}
      ${it.word ? `<br>Sonraki tekrar: ${S.srs[it.word].due.split('-').reverse().join('.')}` : ''}</div>
      ${it.say ? `<div class="row">${sayBtns(it.say)}</div>` : ''}`;
    $('#ok').textContent = 'Sonraki soru →';
    $('#ok').focus();
  };
}

/* ---------- Dinle & Yaz (Dikte) ---------- */
function viewDictation(lessonId) {
  const ls = lessonId && unlocked(lessonId) ? [LESSONS[lessonId - 1]] : reviewLessons();
  const words = shuffle(ls.flatMap(L => L.words.filter(w => !w[0].includes('?')).map(w => ({ text: w[0], word: w[0], tr: w[2] })))).slice(0, 3);
  const lines = shuffle(ls.flatMap(L => L.dialog.filter(d => d[1].split(' ').length <= 6).map(d => ({ text: d[1], tr: d[2] })))).slice(0, 2);
  const list = [...words, ...lines];
  let i = 0, right = 0;
  const run = () => {
    if (i >= list.length) {
      app.innerHTML = `<h1>Dinle & Yaz</h1><div class="card"><h3>Bitti 👏</h3><p>${right}/${list.length} doğru.</p><button class="pri wide" id="re">Yeni dikte</button><a class="btn wide" href="#lessons">Ders haritası</a></div>`;
      $('#re').onclick = () => viewDictation(lessonId);
      return;
    }
    const it = list[i];
    let done = false;
    app.innerHTML = `<h1>Dinle & Yaz</h1>
      <div class="card voice-off">Dikte ses gerektirir. Üstteki düğmeden Sesli moda geç.</div>
      <form id="df" class="card voice-only"><div class="mu">${i + 1}/${list.length} · Dinle ve duyduğunu İngilizce yaz</div>
      <div class="row" style="margin:10px 0">${sayBtns(it.text)}</div>${typed('reply', 'Duyduğunu yaz')}
      <button class="pri wide" id="ok">Kontrol Et</button><div id="fb" aria-live="polite"></div></form>`;
    $('#df').onsubmit = e => {
      e.preventDefault();
      if (done) { i++; run(); return; }
      if (!$('#reply').value.trim()) return;
      done = true;
      const ok = norm($('#reply').value) === norm(it.text);
      if (ok) right++;
      if (it.word) srsGrade(it.word, ok);
      markActivity(); save();
      $('#reply').readOnly = true;
      $('#fb').innerHTML = `<div class="fb ${ok ? 'right' : 'wrong'}"><b>${ok ? '✅ Doğru!' : '❌ Doğrusu:'}</b> ${esc(it.text)}<br>${esc(it.tr)}</div>`;
      $('#ok').textContent = 'Devam →';
    };
    speak(it.text, 1);
  };
  run();
}

/* ---------- Sessiz mod ---------- */
function applyMode() {
  document.body.classList.toggle('silent', S.silent);
  const b = $('#modeBtn');
  b.textContent = S.silent ? '🔇 Sessiz' : '🔊 Sesli';
  b.setAttribute('aria-pressed', S.silent);
  b.title = S.silent ? 'Sessiz (yazılı) mod açık' : 'Sesli mod açık';
}
function toggleMode() {
  S.silent = !S.silent; save(); applyMode();
  if (S.silent) { if (synth) synth.cancel(); stopMic(); }
  /* Sınavdaki dinleme sorularını yazılı soruya çevir */
  if (S.silent && quiz) {
    const cur = quiz.list[quiz.i];
    quiz.list.slice(quiz.i).filter(q => q.type === 'listen').forEach(q => {
      const w = LESSONS[q.lesson - 1].words.find(x => x[0] === q.word);
      Object.assign(q, { type: 'word', topic: 'Kelime bilgisi', q: `“${w[2]}” İngilizcede hangisi?`, say: undefined, limit: LIMITS.word });
    });
    if (!quiz.answered && cur.type === 'word' && $('#qwrap [data-say]')) showQuestion();
  }
  toast(S.silent ? 'Sessiz mod: ses ve mikrofon kapalı.' : 'Sesli mod açık.');
}

/* ---------- Bildirimler: günde en fazla 1 kez ---------- */
const canNotify = () => 'Notification' in window && 'serviceWorker' in navigator && location.protocol.startsWith('http');
const minutes = t => +t.slice(0, 2) * 60 + +t.slice(3);
/* Service worker localStorage okuyamaz: gereken bilgiyi Cache Storage'a kopyalarız */
let mirrorQueue = Promise.resolve();
function mirrorForSW() {
  if (!('caches' in window) || !location.protocol.startsWith('http')) return mirrorQueue;
  const pick = [...dueWords().map(x => x.w[0]), ...Object.keys(S.hard)];
  const data = { on: S.notify.on, time: S.notify.times[0], words: [...new Set(pick.length ? pick : openWords().map(x => x.w[0]))].slice(0, 20) };
  mirrorQueue = mirrorQueue.then(() => caches.open('a1data')).then(c => c.put('notify.json', new Response(JSON.stringify(data)))).catch(e => console.error(e));
  return mirrorQueue;
}
async function askWorker(test) {
  await mirrorForSW();
  const reg = await navigator.serviceWorker.ready;
  reg.active.postMessage({ type: 'notify', test });
}
/* Seçilen saatte (en fazla 30 dk gecikmeyle) service worker'ı dürter */
async function checkNotifications() {
  const n = S.notify;
  if (!n.on || !canNotify() || Notification.permission !== 'granted' || quiz) return;
  const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), t = minutes(n.times[0]);
  if (m >= t && m - t <= 30) await askWorker(false);
}
/* Destekleyen tarayıcıda (kurulu Chrome uygulaması) kapalıyken de dene; zamanlamayı tarayıcı belirler */
async function syncBackground() {
  try {
    const reg = await navigator.serviceWorker.ready;
    if (!reg.periodicSync) return;
    if (S.notify.on) await reg.periodicSync.register('a1-daily', { minInterval: 60 * 60 * 1000 });
    else await reg.periodicSync.unregister('a1-daily');
  } catch (e) { /* izin yoksa sessizce geç */ }
}
/* Uygulama kapalıyken de hatırlatma: seçilen saatleri günlük takvim etkinliği olarak dışa aktar */
function calendarFile(times) {
  const url = location.protocol === 'https:' ? location.origin + location.pathname + '?mode=review' : '';
  const day = isoDay().replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const events = times.map(t => ['BEGIN:VEVENT', `UID:a1-${t.replace(':', '')}@a1kurs`, `DTSTAMP:${stamp}`, `DTSTART:${day}T${t.replace(':', '')}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    'SUMMARY:A1 İngilizce: 1 küçük soru', url ? `DESCRIPTION:${url}` : 'DESCRIPTION:A1 İngilizce uygulamasını aç', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:A1 İngilizce', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//a1kurs//TR', ...events, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}

/* ---------- Ayarlar (2.0 bölümleri) ---------- */
function settingsExtras() {
  const box = document.createElement('div');
  app.querySelector('h1').after(box);
  const draw = () => {
    const n = S.notify;
    const hasVoice = a => !!synth && synth.getVoices().some(v => v.lang.replace('_', '-') === a);
    box.innerHTML = `<div class="card"><h3>Aksan (Sesli mod)</h3>
        <select id="accent" aria-label="Aksan"><option value="en-US">Amerikan (en-US)</option><option value="en-GB">İngiliz (en-GB)</option></select>
        ${synth && synth.getVoices().length && !hasVoice(S.accent) ? '<p class="mu">Bu cihazda seçtiğin aksanın sesi yok; cihaz ayarlarından ses paketi yükle.</p>' : ''}
        <div class="row voice-only" style="margin-top:8px">${sayBtns('Hello! How are you today?')}</div></div>
      <div class="card"><h3>Sakin bildirim</h3>
        <label><input type="checkbox" id="non" ${n.on ? 'checked' : ''}> Günde en fazla 1 bildirim</label>
        ${n.on ? `<p><label>Saat: <input type="time" id="ntime" value="${n.times[0]}"></label></p>
          <button class="wide" id="ntest">Örnek bildirim gönder</button>` : ''}
        <p class="mu">Bildirim, uygulama açık veya arka plandayken seçtiğin saatte gelir. Kurulu Chrome uygulamasında kapalıyken de gelebilir, ama saatini tarayıcı belirler ve garanti değildir.</p>
        ${n.on ? '<button class="wide" id="ics">📅 Bu saati takvime ekle (.ics)</button><p class="mu">Kesin saatte hatırlatma için dosyayı takvimine aktar.</p>' : ''}
      </div>`;
    $('#accent').value = S.accent;
    $('#accent').onchange = e => { S.accent = e.target.value; save(); pickVoice(); draw(); };
    $('#non').onchange = async e => {
      if (e.target.checked) {
        if (!canNotify()) { toast('Bildirim için uygulamayı HTTPS adresinden veya BASLAT.bat ile aç.'); return draw(); }
        if (await Notification.requestPermission() !== 'granted') { toast('Bildirim izni verilmedi. Tarayıcının site izinlerinden açabilirsin.'); return draw(); }
      }
      S.notify.on = e.target.checked;
      save(); await mirrorForSW(); syncBackground(); draw(); checkNotifications();
    };
    if (!n.on) return;
    $('#ntime').onchange = async e => {
      if (!e.target.value) return draw();
      n.times = [e.target.value]; save(); await mirrorForSW(); toast('Saat kaydedildi.'); checkNotifications();
    };
    $('#ntest').onclick = () => Notification.permission === 'granted' ? askWorker(true).catch(() => toast('Bildirim gösterilemedi.')) : toast('Bildirim izni yok.');
    $('#ics').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([calendarFile(n.times)], { type: 'text/calendar' }));
      a.download = 'a1-hatirlatici.ics'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  };
  draw();
  app.insertAdjacentHTML('beforeend', `<p class="mu">Sürüm ${VERSION}</p>`);
}
function initV2() {
  /* Eski sürümde işaretlenen zor kelimeler bugün tekrar listesine girsin */
  Object.keys(S.hard).forEach(w => { if (!S.srs[w]) S.srs[w] = { box: 0, due: isoDay() }; });
  save();
  applyMode();
  $('#modeBtn').onclick = toggleMode;
  S.notify.times = [S.notify.times[0] || '19:00'];
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
    if (e.data?.mode !== 'review') return;
    if (location.hash === '#ask') route(); else location.hash = '#ask';
  });
  setInterval(checkNotifications, 30000);
  document.addEventListener('visibilitychange', () => { mirrorForSW(); checkNotifications(); });
  mirrorForSW().then(checkNotifications);
  syncBackground();
}
