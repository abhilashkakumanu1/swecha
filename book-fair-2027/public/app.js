import { h, shuffle, COLORS, LABELS, boardTabs, coverOf, credit, logos, realCover } from './common.js';
import { certificateStudio, readerTitle } from './studio.js';

const GAME_SECONDS = 75, BLUR_ROUNDS = 3, FEEDBACK_MS = 1000;
const app = document.getElementById('app');
const load = (f) => fetch(`/data/${f}.json`).then((r) => r.json());
const [allBooks, proverbs] = await Promise.all([load('books'), load('proverbs')]);
const books = allBooks.filter((b) => b.active); // retired titles stay in the file so old answers keep their names
const params = new URLSearchParams(location.search);
if (params.has('kiosk')) sessionStorage.kiosk = '1';
let s; // the current play

/* ---------- saving: queue on the device first, then send ---------- */
const QUEUE = 'pending-plays';
const queue = () => { try { return JSON.parse(localStorage[QUEUE] || '{}'); } catch { return {}; } };
const putQueue = (q) => { try { localStorage[QUEUE] = JSON.stringify(q); } catch { /* storage full or blocked */ } };
function save() {
  const { id, name, age, consent, score, correct, answered, data } = s;
  const q = queue();
  q[id] = { name, age, consent, score, correct, answered, data };
  putQueue(q);
  return flush();
}
let sending = Promise.resolve();
const flush = () => (sending = sending.then(async () => {
  for (const [id, play] of Object.entries(queue())) {
    const body = JSON.stringify(play);
    try {
      const r = await fetch(`/api/sessions/${id}`, { method: 'PUT', body, headers: { 'content-type': 'application/json' }, keepalive: true, signal: AbortSignal.timeout(10000) });
      if (!r.ok && r.status !== 400) return;
      const q = queue();
      if (JSON.stringify(q[id]) === body) { delete q[id]; putQueue(q); }
    } catch { return; }
  }
}));
addEventListener('online', flush);
setInterval(flush, 15000);
flush();

/* ---------- helpers ---------- */
let leave = null; // cleanup for the current screen, such as switching the camera off
function show(...nodes) {
  leave?.(); leave = null;
  app.replaceChildren(...nodes);
  scrollTo(0, 0);
  const head = app.querySelector('h1,h2');
  if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
}
const both = (te, en) => [te, h('span', { class: 'en' }, en)];
const uuid = () => {
  // randomUUID is missing on plain http, which the offline stall network uses
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join('');
};
const pointsNote = () => h('div', { class: 'note' }, h('p', {}, h('b', {}, 'పాయింట్లు ఎలా వస్తాయి?')),
  h('p', {}, 'సరైన సమాధానానికి 100. త్వరగా చెబితే అదనంగా 50 వరకు. తప్పు సమాధానానికి కూడా 5.'),
  h('p', { class: 'en' }, 'Right answer: 100 points, plus up to 50 for speed. Even a wrong answer gets 5.'));
const forMode = () => books.filter((b) => b.audience === s.mode || b.audience === 'all');
// Half from the library team's own list, half from the rest, so their picks are not drowned out
const mixed = (n) => {
  const all = shuffle(forMode()), core = all.filter((b) => b.core).slice(0, Math.ceil(n / 2));
  return shuffle([...core, ...all.filter((b) => !core.includes(b)).slice(0, n - core.length)]);
};
const spine = (right, i) => h('i', { class: right ? 'spine' : 'spine thin', style: `--h:${56 + (i * 17) % 22}px;--c:${COLORS[i % COLORS.length]}` });

/* ---------- 1. join ---------- */
function home() {
  s = null;
  delete document.body.dataset.mode;
  const err = h('p', { class: 'error', role: 'alert' });
  const consentText = h('span');
  const age = h('input', { type: 'number', min: 4, max: 110, inputMode: 'numeric', required: true, oninput: updateConsent });
  const name = h('input', { type: 'text', maxLength: 60, required: true, autocomplete: 'off' });
  const consent = h('input', { type: 'checkbox', required: true, onchange: lock });
  const hint = h('span', { class: 'en' });
  const start = h('button', { class: 'primary' }, 'ఆట మొదలుపెట్టండి', hint);
  function lock() {
    start.disabled = !consent.checked;
    hint.textContent = consent.checked ? 'Start the game' : 'Tick the box above to start';
  }
  lock();
  function updateConsent() {
    const minor = age.value && +age.value < 18;
    consentText.replaceChildren(...both(
      minor ? 'మా తల్లిదండ్రులు లేదా టీచర్ అనుమతి ఇచ్చారు.' : 'నా పేరు, సమాధానాలను ఉపయోగించుకోవడానికి అంగీకరిస్తున్నాను.',
      (minor ? 'My parent or teacher says yes: ' : 'I agree: ') + 'Swecha and the A.P. library team may keep my name for my certificate and use my answers to improve libraries. My name can show on the leaderboard.'));
  }
  updateConsent();
  const titles = [['కన్యాశుల్కం', 196], ['బుడుగు', 150], ['వేయిపడగలు', 206], ['మహాప్రస్థానం', 188], ['పంచతంత్రం', 172], ['అమరావతి కథలు', 208], ['మాలపల్లి', 160], ['వేమన', 140, 'lean']];
  show(logos(),
    h('div', { class: 'shelf hero', 'aria-hidden': 'true' }, titles.map(([t, ht, c], i) => h('span', { class: `spine ${c || ''}`, style: `--h:${ht}px;--c:${COLORS[i % COLORS.length]}` }, t))),
    h('div', {}, h('h1', {}, 'మీ పుస్తకాల అర నింపండి'), h('p', {}, '75 సెకన్లలో వీలైనన్ని ప్రశ్నలకు సమాధానం చెప్పండి. అందరికీ సర్టిఫికెట్!', h('span', { class: 'en' }, 'Answer as many questions as you can in 75 seconds. Everyone gets a certificate.'))),
    h('form', { noValidate: true, onsubmit: (e) => {
      e.preventDefault();
      const n = name.value.trim(), a = Math.round(+age.value);
      if (!n) { err.textContent = 'మీ పూర్తి పేరు రాయండి. / Enter your full name.'; return name.focus(); }
      if (!(a >= 4 && a <= 110)) { err.textContent = 'మీ వయసు రాయండి. / Enter your age, from 4 to 110.'; return age.focus(); }
      if (!consent.checked) { err.textContent = 'పైన ఉన్న బాక్స్‌లో టిక్ పెట్టండి. / Tick the box to play.'; return consent.focus(); }
      s = { id: uuid(), name: n, age: a, mode: a <= 14 ? 'kids' : 'adults', consent: true, score: 0, correct: 0, answered: 0, shelf: [],
        data: { read: '', format: [], barrier: '', library: '', favourite: '', suggestion: '', feedback: '', known: [], alreadyRead: [], wantsToRead: [], shown: [], wheel: [], quiz: [] } };
      document.body.dataset.mode = s.mode;
      save();
      ready();
    } },
      h('div', { class: 'row' }, h('label', {}, 'మీ పూర్తి పేరు / Full name', name), h('label', {}, 'వయసు / Age', age)),
      h('label', { class: 'check' }, consent, consentText), err,
      start),
    h('button', { type: 'button', onclick: scores }, 'ఈ రోజు స్కోర్లు', h('span', { class: 'en' }, 'Today\'s scores')));
}

function ready() {
  show(h('h1', {}, `సిద్ధమా, ${s.name}?`),
    h('p', {}, '75 సెకన్లలో వీలైనన్ని ఎక్కువ ప్రశ్నలకు సమాధానం చెప్పండి.', h('span', { class: 'en' }, 'Answer as many questions as you can in 75 seconds. Each answer adds a book to your shelf.')),
    pointsNote(), h('button', { class: 'primary', onclick: play }, 'మొదలుపెట్టండి', h('span', { class: 'en' }, 'Start the clock')));
}

async function scores() {
  const box = h('section', {}, h('p', {}, 'Loading...'));
  show(h('h2', {}, 'ఈ రోజు అత్యధిక స్కోర్లు'), h('p', {}, 'Today\'s top scores'), box, pointsNote(), h('button', { class: 'ink', onclick: home }, 'వెనక్కి', h('span', { class: 'en' }, 'Back')));
  try { box.replaceChildren(boardTabs(await (await fetch('/api/leaderboard')).json())); }
  catch { box.replaceChildren(h('p', {}, 'స్కోర్లు చూడాలంటే ఇంటర్నెట్ కావాలి. / Scores need a connection. Try again in a minute.')); }
}

/* ---------- 2. the timed game ---------- */
function makeQuestions() {
  const pool = forMode();
  const pick = (b, key) => shuffle([...new Set(pool.map((x) => x[key]))].filter((x) => x !== b[key])).slice(0, 3);
  const titleOption = (t) => { const b = books.find((x) => x.title === t); return { value: t, en: b.titleEn, id: b.id }; };
  const sametha = proverbs.filter((p) => s.mode === 'adults' || p.easy).map((p) => ({
    type: 'proverb', id: p.answer, ask: 'సామెత పూర్తి చేయండి', askEn: 'Complete the proverb', big: p.text.replace('___', '＿＿＿'), answer: p.answer, after: p.meaning,
    options: shuffle([p.answer, ...p.wrong]).map((value) => ({ value })) }));
  const story = pool.filter((b) => b.clue).map((b) => ({
    type: 'clue', id: b.id, ask: 'ఇది ఏ పుస్తకం?', askEn: 'Name the book', emoji: s.mode === 'kids' ? b.emoji : null, big: b.clue, sub: b.clueEn, answer: b.title,
    after: `${b.titleEn}, ${b.authorEn}`, options: shuffle([b.title, ...pick(b, 'title')]).map(titleOption) }));
  const author = pool.filter((b) => !['folk', 'magazine'].includes(b.genre) && s.mode === 'adults').map((b) => ({
    type: 'author', id: b.id, ask: 'ఈ పుస్తక రచయిత ఎవరు?', askEn: 'Who wrote it?', big: b.title, sub: b.titleEn, answer: b.author, after: `${b.titleEn}, ${b.authorEn}`,
    options: shuffle([b.author, ...pick(b, 'author')]).map((value) => ({ value, en: books.find((x) => x.author === value).authorEn })) }));
  const covers = shuffle(pool.filter(realCover)).slice(0, BLUR_ROUNDS).map((b) => ({
    type: 'cover', id: b.id, ask: 'ఈ ముఖచిత్రం ఏ పుస్తకానిది?', askEn: 'Which book has this cover?', cover: b, answer: b.title,
    after: `${b.titleEn}, ${b.authorEn}`, options: shuffle([b.title, ...pick(b, 'title')]).map(titleOption) }));
  for (const q of covers) (q.img = new Image()).src = q.cover.cover; // load early so the blur never waits
  const decks = [sametha, covers, story, author].map(shuffle).filter((d) => d.length);
  const out = [];
  while (decks.some((d) => d.length)) for (const d of decks) if (d.length) out.push(d.pop());
  return out;
}

function play() {
  const questions = makeQuestions();
  const endsAt = performance.now() + GAME_SECONDS * 1000;
  const clock = h('span'), points = h('span', {}, '0'), bar = h('i');
  const shelf = h('div', { class: 'shelf', 'aria-hidden': 'true' });
  const stage = h('section', { style: 'display:grid;gap:1rem' });
  const result = h('p', { class: 'sr', role: 'status' }); // read aloud by screen readers
  let over = false, next;
  show(h('div', { class: 'hud' }, clock, points), h('div', { class: 'time' }, bar), stage, shelf, result);
  const tick = setInterval(update, 100);
  function update() {
    const left = Math.max(0, endsAt - performance.now());
    clock.textContent = `${Math.ceil(left / 1000)}s`;
    bar.style.transform = `scaleX(${left / (GAME_SECONDS * 1000)})`;
    if (!left) finish();
  }
  function finish() {
    if (over) return;
    over = true; clearInterval(tick); clearTimeout(next);
    save(); survey();
  }
  function ask() {
    if (over) return;
    const q = questions.shift();
    if (!q) return finish();
    if (q.img && !q.img.naturalWidth) { // cover not here yet on a slow network: try it later, then give up
      if ((q.tries = (q.tries || 0) + 1) < 4) questions.splice(4, 0, q);
      return ask();
    }
    const shown = performance.now();
    const buttons = q.options.map((o) => h('button', { onclick: () => choose(o) }, o.value, o.en && h('span', { class: 'en' }, o.en)));
    function choose(o) {
      if (over) return;
      const right = o.value === q.answer;
      const ms = Math.round(performance.now() - shown), quick = Math.max(0, 1 - ms / 10000);
      s.data.quiz.push({ t: q.type, q: q.id, ok: right ? 1 : 0, pick: right ? '' : o.id || o.value, ms });
      s.answered++;
      if (right) s.correct++;
      s.score += right ? 100 + Math.round(50 * quick) : 5;
      s.shelf.push(right);
      points.textContent = s.score;
      shelf.append(spine(right, s.shelf.length - 1));
      q.options.forEach((x, i) => {
        buttons[i].disabled = true;
        if (x.value === q.answer) buttons[i].classList.add('right');
        else if (x === o) buttons[i].classList.add('wrong');
      });
      stage.querySelector('.blurred')?.classList.add('clear');
      result.textContent = right ? 'భలే!' : `సరైన సమాధానం: ${q.answer}`;
      next = setTimeout(ask, FEEDBACK_MS);
    }
    stage.replaceChildren(
      h('div', { class: 'question' }, h('p', {}, `${q.ask} / ${q.askEn}`), q.emoji && h('p', { class: 'emoji' }, q.emoji), q.cover && h('div', { class: 'blurred' }, coverOf(q.cover)), q.big && h('p', { class: 'big' }, q.big), q.sub && h('p', { class: 'en' }, q.sub)),
      h('div', { class: 'options' }, buttons));
  }
  update(); ask();
}

/* ---------- 3. a few taps about reading ---------- */
function survey() {
  const option = ([te, en], onclick) => h('button', { onclick, 'aria-pressed': 'false' }, te, h('span', { class: 'en' }, en));
  const toggle = (e, list, v) => {
    const on = e.currentTarget.classList.toggle('chosen');
    e.currentTarget.setAttribute('aria-pressed', on);
    return on ? [...list, v] : list.filter((x) => x !== v);
  };
  const next = (done, te = 'తర్వాత', en = 'Next') => h('button', { class: 'primary', onclick: done }, te, h('span', { class: 'en' }, en));
  const one = (key, te, en) => (done) => [h('h2', {}, te), h('p', {}, en), h('div', { class: 'options' },
    Object.entries(LABELS[key]).map(([v, label]) => option(label, (e) => {
      if (s.data[key]) return;
      s.data[key] = v; e.currentTarget.classList.add('chosen'); setTimeout(done, 200);
    })))];
  const steps = [
    one('read', 'పాఠ్యపుస్తకాలు కాకుండా, తెలుగు పుస్తకం ఎప్పుడైనా చదివారా?', 'Apart from school textbooks, have you ever read a Telugu book?'),
    (done) => [h('h2', {}, 'మీకు ఎలాంటి పుస్తకాలు చదవడం ఇష్టం?'), h('p', {}, 'నచ్చినవన్నీ ఎంచుకోండి. / Which kinds of book do you like? Pick all that apply.'),
      h('div', { class: 'options' }, Object.entries(LABELS.format).map(([v, label]) => option(label, (e) => { s.data.format = toggle(e, s.data.format, v); }))), next(done)],
    one('barrier', 'ఎందుకు ఎక్కువ చదవట్లేదు?', 'Why don\'t you read more Telugu books?'),
    one('library', 'మీరు పబ్లిక్ లైబ్రరీకి చివరిసారిగా ఎప్పుడు వెళ్లారు?', 'When was the last time you visited a public library?'),
    (done, list = mixed(9)) => (s.data.shown = list.map((b) => b.id)) && [h('h2', {}, 'వీటిలో మీకు తెలిసిన పుస్తకాలు ఏవి?'), h('p', {}, 'తెలిసిన పుస్తకాలన్నింటికీ టిక్ పెట్టండి. / Tick every book you have heard of.'),
      h('div', { class: 'shop' }, list.map((b) => h('button', { 'aria-pressed': 'false', 'aria-label': `${b.title}, ${b.titleEn}`, onclick: (e) => { s.data.known = toggle(e, s.data.known, b.id); } }, coverOf(b), realCover(b) && h('span', {}, b.title)))), next(done)],
    (done) => {
      const fav = h('input', { type: 'text', maxLength: 80, autocomplete: 'off' });
      const sug = h('input', { type: 'text', maxLength: 80, autocomplete: 'off' });
      return [h('h2', {}, 'మీ మాట'), h('p', {}, 'ఇష్టమైతే రాయండి. / Optional. You can skip these.'),
        h('label', {}, 'మీకు ఇష్టమైన పుస్తకం / Your favourite book', fav),
        h('label', {}, 'గ్రంథాలయంలో ఏ పుస్తకం ఉండాలి? / Suggest a book for the library', sug),
        next(() => { s.data.favourite = fav.value.trim(); s.data.suggestion = sug.value.trim(); done(); }, 'చక్రం దగ్గరకు వెళ్దాం', 'Go to the book wheel')];
    },
  ];
  const run = (i) => {
    if (i === steps.length) { save(); return wheel(); }
    show(h('p', {}, i ? `${i + 1} / ${steps.length}` : `${s.answered} సమాధానాలు, ${s.score} పాయింట్లు! / ${s.score} points. ${steps.length} short questions, then your certificate.`), ...steps[i](() => run(i + 1)));
  };
  run(0);
}

/* ---------- 4. book wheel ---------- */
function wheel() {
  let slots = mixed(8);
  s.data.wheel = slots.map((b) => b.id);
  const bag = shuffle(forMode().filter((b) => !slots.includes(b)));
  let turn = 0, picked = null;
  const canvas = h('canvas', { width: 880, height: 880 });
  const result = h('div', { class: 'actions', role: 'status' });
  const slow = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw() {
    const c = canvas.getContext('2d'), arc = (Math.PI * 2) / slots.length;
    c.setTransform(1, 0, 0, 1, 440, 440);
    c.clearRect(-440, -440, 880, 880);
    slots.forEach((b, i) => {
      c.save(); c.rotate(i * arc);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 424, 0, arc); c.fillStyle = COLORS[i % 4]; c.fill();
      c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
      c.rotate(arc / 2); c.fillStyle = '#fff'; c.textAlign = 'right'; c.textBaseline = 'middle';
      let size = 38; do c.font = `${size--}px Ramabhadra`; while (c.measureText(b.title).width > 285 && size > 16);
      c.fillText(b.title, 366, 0); c.restore(); // 366 keeps titles clear of the pointer
    });
    c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fillStyle = '#fff'; c.fill();
  }
  let busy = false;
  function spin(back = false) {
    if (busy || picked) return;
    busy = true;
    result.replaceChildren(h('p', {}, 'తిరుగుతోంది... / Spinning'));
    const i = Math.floor(Math.random() * slots.length), step = 360 / slots.length;
    const target = (((270 - (i + 0.5) * step) % 360) + 360) % 360;
    const extra = slow ? 1440 : 0;
    turn = back ? Math.floor(turn / 360) * 360 - extra - 360 + target : Math.ceil(turn / 360) * 360 + extra + target;
    const ms = slow ? 2800 : 0;
    canvas.style.transition = `transform ${ms}ms cubic-bezier(.12,.7,.1,1)`;
    canvas.style.transform = `rotate(${turn}deg)`;
    setTimeout(() => { busy = false; picked = slots[i]; reveal(i); }, ms + 100);
  }
  function reveal(i) {
    const b = picked;
    result.replaceChildren(
      h('div', { class: 'question pick' }, coverOf(b), h('div', {}, h('p', { class: 'big' }, b.title), h('p', {}, `${b.author} / ${b.titleEn}`), b.clue && h('p', { class: 'en' }, b.clueEn))),
      h('div', { class: 'actions two' },
        h('button', { class: 'ink', onclick: () => {
          s.data.alreadyRead.push(b.id);
          if (bag.length) { slots[i] = bag.pop(); s.data.wheel.push(slots[i].id); } else slots.splice(i, 1);
          save();
          if (!slots.length) return certificate();
          picked = null; draw(); spin();
        } }, 'ఇది చదివాను', h('span', { class: 'en' }, 'Already read it, spin again')),
        h('button', { class: 'primary', onclick: () => { s.data.wantsToRead.push(b.id); s.book = b; save(); certificate(); } }, 'ఇది చదువుతాను', h('span', { class: 'en' }, 'I\'ll read this one'))));
  }
  show(h('h2', {}, 'ఏ పుస్తకం చదవాలి? చక్రాన్నే అడుగుదాం!'), h('p', {}, 'చక్రాన్ని వేలితో తిప్పండి. ఆగిన చోట ఉన్న పుస్తకం మీ కోసమే.', h('span', { class: 'en' }, 'Not sure what to read next? Drag the wheel or press the button. It picks a Telugu book for you. Already read it? Tell us and spin again.')), h('div', { class: 'wheel' }, canvas), result);
  result.append(h('button', { class: 'primary', onclick: () => spin() }, 'చక్రం తిప్పండి', h('span', { class: 'en' }, 'Spin the wheel')));
  // Drag or flick to spin
  let grab = null;
  const angle = (e) => { const r = canvas.parentElement.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  canvas.onpointerdown = (e) => { if (busy || picked) return; canvas.setPointerCapture(e.pointerId); canvas.style.transition = 'none'; grab = { last: angle(e), moved: 0 }; };
  canvas.onpointermove = (e) => {
    if (!grab) return;
    const a = angle(e), d = ((a - grab.last + 540) % 360) - 180;
    grab.last = a; grab.moved += d; turn += d;
    canvas.style.transform = `rotate(${turn}deg)`;
  };
  canvas.onpointerup = canvas.onpointercancel = () => { const g = grab; grab = null; if (g && Math.abs(g.moved) > 12) { void canvas.offsetWidth; spin(g.moved < 0); } };
  document.fonts.load('38px Ramabhadra', 'అ').then(draw, draw);
}

/* ---------- 5. certificate: the photo never leaves this device ---------- */
function certificate() {
  const c = certificateStudio({ name: s.name, mode: s.mode, title: readerTitle(s.correct), answers: s.answered, score: s.score, book: s.book });
  const rate = h('section', {}, h('h2', {}, 'ఆట ఎలా ఉంది?'), h('p', {}, 'How was the game?'), h('div', { class: 'chips' }, Object.entries(LABELS.feedback).map(([v, [te, en]]) => h('button', { onclick: () => {
    s.data.feedback = v; save(); rate.replaceChildren(h('p', {}, 'ధన్యవాదాలు! / Thank you!'));
  } }, te, h('span', { class: 'en' }, en)))));
  const board = h('section');
  show(h('h2', {}, `అభినందనలు, ${s.name}!`), h('p', {}, `${s.answered} సమాధానాలు, ${s.score} పాయింట్లు. / ${s.answered} answers, ${s.score} points.`),
    c.canvas, c.err, c.snap, c.share,
    h('div', { class: 'actions two' }, c.buttons,
      h('button', { onclick: home }, 'కొత్త ఆట', h('span', { class: 'en' }, 'Next player'))),
    h('p', { class: 'en' }, 'మీ ఫోటో ఈ ఫోన్ లేదా కంప్యూటర్‌లోనే ఉంటుంది. / Your photo stays on this device. We do not upload or keep it.'), rate, board, pointsNote());
  leave = c.close;
  const mode = s.mode;
  save().then(() => fetch('/api/leaderboard')).then((r) => r.ok && r.json()).then((b) => b && board.replaceChildren(h('h2', {}, 'ఈ రోజు అత్యధిక స్కోర్లు'), h('p', {}, 'Today\'s top scores'), boardTabs(b, mode))).catch(() => {});
}

/* Stall computers (?kiosk) go back to the start when someone walks away */
if (sessionStorage.kiosk) {
  let idle;
  const reset = () => { clearTimeout(idle); idle = setTimeout(() => s && home(), 90000); };
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, reset);
  reset();
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
app.after(credit(!sessionStorage.kiosk));
home();
