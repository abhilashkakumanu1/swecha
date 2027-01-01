// Copies plays saved on the stall laptop to the live site. Safe to run many times.
// Usage: LIVE_URL=https://... ADMIN_KEY=... npm run sync   (LOCAL_KEY if the laptop's key differs)
const { LIVE_URL, ADMIN_KEY, LOCAL_KEY = ADMIN_KEY, LOCAL_URL = 'http://localhost:8787' } = process.env;
if (!LIVE_URL || !ADMIN_KEY) throw new Error('Set LIVE_URL and ADMIN_KEY');
const res = await fetch(`${LOCAL_URL}/api/admin/export.json`, { headers: { authorization: `Bearer ${LOCAL_KEY}` } });
if (!res.ok) throw new Error(`Laptop export failed: ${res.status}`);
const rows = await res.json();
let ok = 0;
for (const r of rows) {
  const put = await fetch(`${LIVE_URL}/api/sessions/${r.id}`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${ADMIN_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ ...r, consent: true, createdAt: r.created_at }),
  });
  if (put.ok) ok++;
  else console.error(r.id, put.status, await put.text());
}
console.log(`Synced ${ok} of ${rows.length}`);
if (ok !== rows.length) process.exitCode = 1;
