const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const IST = 5.5 * 3600 * 1000;
const DAY = 86400 * 1000;
const int = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v)) || 0));
const text = (v, max) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
const ids = (v) => (Array.isArray(v) ? v.slice(0, 60).map((x) => text(x, 40)) : []);

async function isAdmin(request, env) {
  if (!env.ADMIN_KEY) return false;
  const digest = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  const given = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  const [a, b] = (await Promise.all([digest(given), digest(env.ADMIN_KEY)])).map((x) => new Uint8Array(x));
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

const QUIZ = ['proverb', 'clue', 'author', 'cover'];
function cleanData(d = {}) {
  return {
    read: text(d.read, 20),
    format: ids(Array.isArray(d.format) ? d.format : [d.format]).filter(Boolean), // pick any; old plays sent one
    barrier: text(d.barrier, 20),
    library: text(d.library, 20),
    favourite: text(d.favourite, 80),
    suggestion: text(d.suggestion, 80),
    feedback: text(d.feedback, 20),
    known: ids(d.known),
    alreadyRead: ids(d.alreadyRead),
    wantsToRead: ids(d.wantsToRead),
    shown: ids(d.shown), // the titles behind "known"
    wheel: ids(d.wheel),
    // One entry per question answered. q is a book id, or the missing word for a proverb. pick is the wrong choice
    quiz: (Array.isArray(d.quiz) ? d.quiz : []).slice(0, 150).filter((x) => QUIZ.includes(x?.t)).map((x) => (
      { t: x.t, q: text(x.q, 40), ok: x.ok ? 1 : 0, pick: text(x.pick, 60), ms: int(x.ms, 0, 75000) })),
  };
}

async function saveSession(request, env, id) {
  if (!UUID.test(id)) return json({ error: 'Bad session id' }, 400);
  const raw = await request.text();
  if (raw.length > 40000) return json({ error: 'Too large' }, 413);
  let s;
  try { s = JSON.parse(raw); } catch { return json({ error: 'Bad JSON' }, 400); }
  const name = text(s?.name, 60);
  const age = int(s?.age, 0, 120);
  if (!name || age < 3 || s.consent !== true) return json({ error: 'Name, age and consent are required' }, 400);

  const admin = await isAdmin(request, env);
  const now = Date.now();
  // Only the stall-laptop sync may backdate a play or carry its hidden flag over.
  const created = admin && Number(s.createdAt) > 0 ? Number(s.createdAt) : now;
  const hidden = admin && s.hidden ? 1 : 0;
  const answered = int(s.answered, 0, 150);
  const correct = int(s.correct, 0, answered);
  const score = int(s.score, 0, correct * 150 + (answered - correct) * 5);

  await env.DB.prepare(
    `INSERT INTO sessions (id,name,age,mode,score,correct,answered,data,hidden,created_at,updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET score=excluded.score, correct=excluded.correct,
       answered=excluded.answered, data=excluded.data, updated_at=excluded.updated_at,
       hidden=MAX(sessions.hidden, excluded.hidden)`
  ).bind(id, name, age, age <= 14 ? 'kids' : 'adults', score, correct, answered,
    JSON.stringify(cleanData(s.data)), hidden, created, now).run();
  return json({ ok: true });
}

async function leaderboard(env) {
  const today = Math.floor((Date.now() + IST) / DAY);
  // Must match idx_sessions_top (migration 0002), or every TV refresh reads the whole day
  const top = (mode) => env.DB.prepare(`SELECT name, score, correct, answered FROM sessions
      WHERE hidden = 0 AND answered > 0 AND mode = ? AND (created_at + 19800000) / 86400000 = ?
      ORDER BY score DESC, updated_at LIMIT 6`).bind(mode, today);
  const [kids, adults] = await env.DB.batch([top('kids'), top('adults')]);
  return json({ kids: kids.results, adults: adults.results });
}

const allRows = async (env) =>
  (await env.DB.prepare('SELECT * FROM sessions ORDER BY created_at DESC LIMIT 20000').all())
    .results.map((r) => ({ ...r, data: JSON.parse(r.data) }));

// The free plan allows about 10 ms of work per request, so the quiz history is left out here and counted by the database
async function insightData(env) {
  const [plays, quiz] = await env.DB.batch([
    env.DB.prepare("SELECT id, name, age, score, hidden, json_remove(data, '$.quiz') AS data FROM sessions ORDER BY created_at DESC LIMIT 20000"),
    env.DB.prepare(`SELECT json_extract(q.value, '$.t') AS t, json_extract(q.value, '$.q') AS q, COUNT(*) AS asked,
      SUM(json_extract(q.value, '$.ok')) AS correct FROM sessions, json_each(sessions.data, '$.quiz') AS q GROUP BY 1, 2`),
  ]);
  return { ...insights(plays.results.map((r) => ({ ...r, data: JSON.parse(r.data) }))), quiz: quiz.results };
}

// Oldest first, so a play that arrives during the download cannot shift the later parts
const CSV_PAGE = 250;
async function csvPart(env, offset) {
  const { results } = await env.DB.prepare('SELECT * FROM sessions ORDER BY created_at, id LIMIT ? OFFSET ?').bind(CSV_PAGE, offset).all();
  return csv(results.map((r) => ({ ...r, data: JSON.parse(r.data) })), offset === 0);
}

const PAGE = 50;
async function submissions(env, params) {
  const like = '%' + text(params.get('q'), 60).replace(/[\\%_]/g, '\\$&') + '%';
  const { results } = await env.DB.prepare(`SELECT id, name, age, mode, score, correct, answered, hidden, created_at,
      json_extract(data, '$.wantsToRead[#-1]') AS book FROM sessions
      WHERE name LIKE ? ESCAPE '\\' ORDER BY created_at DESC, id LIMIT ? OFFSET ?`)
    .bind(like, PAGE + 1, int(params.get('offset'), 0, 1e6)).all();
  return json({ rows: results.slice(0, PAGE), more: results.length > PAGE });
}

function insights(rows) {
  const bands = [['3-8', 8], ['9-14', 14], ['15-24', 24], ['25-40', 40], ['41-60', 60], ['61+', 999]];
  const out = { players: rows.length, answered: 0, ages: {}, readByAge: {}, read: {}, format: {}, barrier: {},
    library: {}, favourite: {}, suggestion: {}, feedback: {}, known: {}, alreadyRead: {}, wantsToRead: {}, shown: {}, knownShown: {} };
  const add = (o, k) => { if (k) o[k] = (o[k] || 0) + 1; };
  for (const { age, data } of rows) {
    const band = bands.find(([, max]) => age <= max)[0];
    add(out.ages, band);
    if (data.read) {
      out.answered++;
      const b = (out.readByAge[band] ||= { yes: 0, total: 0 });
      b.total++;
      if (data.read !== 'never') b.yes++;
    }
    for (const k of ['read', 'barrier', 'library', 'favourite', 'suggestion', 'feedback']) add(out[k], data[k]);
    for (const k of ['format', 'known', 'alreadyRead', 'wantsToRead']) for (const id of new Set([data[k]].flat())) add(out[k], id);
    for (const id of data.shown || []) { add(out.shown, id); if (data.known.includes(id)) add(out.knownShown, id); }
  }
  out.recent = rows.slice(0, 30).map(({ id, name, age, score, hidden }) => ({ id, name, age, score, hidden }));
  return out;
}

function csv(rows, first) {
  const cell = (v) => {
    let s = Array.isArray(v) ? v.join('; ') : String(v ?? '');
    if (/^[=+\-@\t]/.test(s)) s = "'" + s; // stop spreadsheets running it as a formula
    return `"${s.replace(/"/g, '""')}"`;
  };
  const dataCols = ['read', 'format', 'barrier', 'library', 'favourite', 'suggestion', 'feedback', 'shown', 'known', 'wheel', 'alreadyRead', 'wantsToRead'];
  const quiz = (x) => `${x.t} ${x.q}: ${x.ok ? 'right' : `wrong, picked ${x.pick}`} (${(x.ms / 1000).toFixed(1)}s)`;
  const lines = first ? [['time', 'name', 'age', 'mode', 'score', 'correct', 'answered', ...dataCols, 'quiz'].join(',')] : [];
  for (const r of rows) {
    lines.push([new Date(r.created_at).toISOString(), r.name, r.age, r.mode, r.score, r.correct, r.answered,
      ...dataCols.map((c) => r.data[c]), (r.data.quiz || []).map(quiz)].map(cell).join(','));
  }
  return new Response((first ? '\ufeff' : '') + lines.map((l) => l + '\n').join(''), {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      const session = pathname.match(/^\/api\/sessions\/([^/]+)$/);
      if (session && request.method === 'PUT') return await saveSession(request, env, session[1]);
      if (pathname === '/api/leaderboard' && request.method === 'GET') return await leaderboard(env);
      if (pathname.startsWith('/api/admin/')) {
        if (!(await isAdmin(request, env))) return json({ error: 'Wrong admin key' }, 401);
        if (pathname === '/api/admin/insights') return json(await insightData(env));
        if (pathname === '/api/admin/submissions') return await submissions(env, searchParams);
        if (pathname === '/api/admin/export.csv') return await csvPart(env, int(searchParams.get('offset'), 0, 1e6));
        if (pathname === '/api/admin/export.json') return json(await allRows(env));
        const hide = pathname.match(/^\/api\/admin\/hide\/([^/]+)$/);
        if (hide && request.method === 'POST') {
          await env.DB.prepare('UPDATE sessions SET hidden = 1 - hidden WHERE id=?').bind(hide[1]).run();
          return json({ ok: true });
        }
      }
      return json({ error: 'Not found' }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: 'Server error' }, 500);
    }
  },
};
