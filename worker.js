// Records sign-ups from /eidl-guide/ and serves everything else as static files.
// Sign-ups go to the D1 database bound as LEADS (Cloudflare creates it on first deploy).
// If the database is missing or fails, the visitor still gets the guide.
const SCHEMA = `CREATE TABLE IF NOT EXISTS guide_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  guide TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
  source TEXT, page TEXT, referrer TEXT, country TEXT, user_agent TEXT)`;

const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/guide-request') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);

    let data;
    try {
      data = await request.json();
    } catch {
      return json({ ok: false, error: 'bad request' }, 400);
    }
    if (clip(data.company_website, 200)) return json({ ok: true }); // spam trap
    const name = clip(data.name, 120);
    const email = clip(data.email, 200);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: 'name and email required' }, 400);
    }

    if (env.LEADS) {
      try {
        await env.LEADS.prepare(SCHEMA).run();
        await env.LEADS.prepare(
          'INSERT INTO guide_requests (guide, name, email, source, page, referrer, country, user_agent) VALUES (?,?,?,?,?,?,?,?)'
        )
          .bind(
            'sba-eidl-oic', name, email,
            clip(data.source, 80), clip(data.page, 200), clip(data.ref, 300),
            (request.cf && request.cf.country) || '', clip(request.headers.get('user-agent'), 300)
          )
          .run();
      } catch (e) {
        console.error('guide request not saved', e);
      }
    }
    return json({ ok: true });
  },
};
