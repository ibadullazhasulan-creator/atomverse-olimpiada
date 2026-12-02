// Atomverse API — Vercel Serverless Function (Node.js, тәуелділіксіз)
// Деректер: Upstash Redis (Vercel Storage → Upstash for Redis арқылы қосылады)
// Қажетті айнымалылар: ADMIN_PASSWORD, SESSION_SECRET,
//   KV_REST_API_URL + KV_REST_API_TOKEN  (немесе UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
const crypto = require('crypto');

const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const ADMIN_PW = process.env.ADMIN_PASSWORD || '';
let SECRET = process.env.SESSION_SECRET || '';
const K_ADMIN = 'av:admin'; // ADMIN_PASSWORD берілмесе, админ құпия сөзінің хэші осында сақталады
const K_SECRET = 'av:secret';
const K_STUD = 'av:students';
const K_PROG = 'av:progress:';
const K_ATT = 'av:attempts:'; // әр оқушының тапсырған тесттері мен жауаптары

async function redis(...cmd) {
  const r = await fetch(R_URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + R_TOK, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

async function ensureSecret() {
  if (SECRET) return;
  await redis('SET', K_SECRET, crypto.randomBytes(32).toString('hex'), 'NX');
  SECRET = await redis('GET', K_SECRET);
}
async function storedAdmin() { const raw = await redis('GET', K_ADMIN); return raw ? JSON.parse(raw) : null; }
const b64u = (b) => Buffer.from(b).toString('base64url');
function sign(payload) {
  const body = b64u(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  return body + '.' + sig;
}
function verify(tok) {
  if (!tok || typeof tok !== 'string' || !tok.includes('.')) return null;
  const [body, sig] = tok.split('.');
  const exp = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return null;
  const p = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (p.exp < Date.now()) return null;
  return p;
}
function hashPw(pw, salt) {
  salt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pw), salt, 32).toString('hex');
  return { salt, hash };
}
function samePw(pw, salt, hash) {
  const h = crypto.scryptSync(String(pw), salt, 32);
  return crypto.timingSafeEqual(h, Buffer.from(hash, 'hex'));
}
const clean = (s, n = 80) => String(s == null ? '' : s).trim().slice(0, n);
const okLogin = (l) => /^[a-z0-9._-]{3,32}$/.test(l);
const PKGS = ['c7', 'base', 'c9', 'c10', 'c11', 'b7', 'b8', 'all'];
// Сұрақ/тест кілтінің қай сыныпқа жататынын анықтау: c7-*, mock7 → c7; c9-*, mock9 → c9; қалғаны → base
const trackOfKey = (k) => /^(c7-|mock7$|v7-)/.test(k) ? 'c7' : /^(c9-|mock9$|v9-|ol9-)/.test(k) ? 'c9' : /^ol10-/.test(k) ? 'c10' : /^ol11-/.test(k) ? 'c11' : /^vb7-/.test(k) ? 'b7' : /^vb8-/.test(k) ? 'b8' : 'base';
const publicStudent = (s) => ({ pkg: PKGS.includes(s.pkg) ? s.pkg : 'all', login: s.login, name: s.name, grade: s.grade, phone: s.phone, paid: !!s.paid, active: s.active !== false, note: s.note, created: s.created, lastSeen: s.lastSeen || null });

async function getStudent(login) {
  const raw = await redis('HGET', K_STUD, login);
  return raw ? JSON.parse(raw) : null;
}
async function putStudent(s) { await redis('HSET', K_STUD, s.login, JSON.stringify(s)); }
async function getProgress(login) {
  const raw = await redis('GET', K_PROG + login);
  return raw ? JSON.parse(raw) : {};
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, obj) => res.status(code).json(obj);
  const action = req.query.action;
  const b = (req.body && typeof req.body === 'object') ? req.body : {};

  try {
    const db = !!(R_URL && R_TOK);
    if (action === 'ping') {
      let setup = false;
      if (db && !ADMIN_PW) { try { setup = !(await storedAdmin()); } catch (e) { return send(200, { ok: true, db: false }); } }
      return send(200, { ok: true, db, admin: true, setup });
    }
    if (!db) return send(503, { error: 'no_db' });
    if (req.method !== 'POST') return send(405, { error: 'method' });
    await ensureSecret();
    const authz = verify((req.headers.authorization || '').replace(/^Bearer /, ''));
    if (action === 'admin-setup') {
      // Алғашқы іске қосу: ADMIN_PASSWORD жоқ және құпия сөз әлі орнатылмаған болса ғана
      if (ADMIN_PW || (await storedAdmin())) return send(409, { error: 'already_set' });
      const pw = String(b.password || '');
      if (pw.length < 8) return send(400, { error: 'short_password' });
      const ok = await redis('SET', K_ADMIN, JSON.stringify(hashPw(pw)), 'NX');
      if (!ok) return send(409, { error: 'already_set' });
      return send(200, { token: sign({ r: 'admin', exp: Date.now() + 12 * 3600e3 }) });
    }

    // ---------- АДМИН ----------
    if (action === 'admin-login') {
      let ok = false;
      if (ADMIN_PW) { const a = Buffer.from(String(b.password || '')), e = Buffer.from(ADMIN_PW); ok = a.length === e.length && crypto.timingSafeEqual(a, e); }
      else { const st = await storedAdmin(); ok = !!st && samePw(b.password || '', st.salt, st.hash); }
      if (!ok) { await new Promise(r => setTimeout(r, 600)); return send(401, { error: 'bad_password' }); }
      return send(200, { token: sign({ r: 'admin', exp: Date.now() + 12 * 3600e3 }) });
    }

    if (['students', 'student-save', 'student-delete', 'student-attempts'].includes(action)) {
      if (!authz || authz.r !== 'admin') return send(401, { error: 'auth' });

      if (action === 'students') {
        const all = (await redis('HGETALL', K_STUD)) || [];
        const list = [];
        for (let i = 0; i < all.length; i += 2) list.push(JSON.parse(all[i + 1]));
        const progs = list.length ? await redis('MGET', ...list.map(s => K_PROG + s.login)) : [];
        return send(200, {
          students: list.map((s, i) => ({ ...publicStudent(s), progress: progs[i] ? JSON.parse(progs[i]) : {} }))
            .sort((x, y) => (y.created || 0) - (x.created || 0))
        });
      }

      if (action === 'student-save') {
        const login = clean(b.login, 32).toLowerCase();
        if (!okLogin(login)) return send(400, { error: 'bad_login' });
        const name = clean(b.name, 80);
        if (!name) return send(400, { error: 'no_name' });
        const old = await getStudent(login);
        if (b.isNew && old) return send(409, { error: 'exists' });
        const s = old || { login, created: Date.now() };
        s.name = name; s.grade = clean(b.grade, 10); s.phone = clean(b.phone, 30); s.note = clean(b.note, 200);
        s.paid = !!b.paid; s.active = b.active !== false;
        s.pkg = PKGS.includes(b.pkg) ? b.pkg : (s.pkg || 'all');
        if (b.password) {
          if (String(b.password).length < 4) return send(400, { error: 'short_password' });
          Object.assign(s, hashPw(b.password));
        } else if (!old) return send(400, { error: 'no_password' });
        await putStudent(s);
        return send(200, { student: publicStudent(s) });
      }

      if (action === 'student-delete') {
        const login = clean(b.login, 32).toLowerCase();
        await redis('HDEL', K_STUD, login);
        await redis('DEL', K_PROG + login);
        await redis('DEL', K_ATT + login);
        return send(200, { ok: true });
      }

      if (action === 'student-attempts') {
        const login = clean(b.login, 32).toLowerCase();
        const raw = (await redis('LRANGE', K_ATT + login, 0, 199)) || [];
        return send(200, { attempts: raw.map((x) => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean) });
      }
    }

    // ---------- ОҚУШЫ ----------
    if (action === 'login') {
      const login = clean(b.login, 32).toLowerCase();
      const s = okLogin(login) ? await getStudent(login) : null;
      if (!s || !samePw(b.password || '', s.salt, s.hash)) { await new Promise(r => setTimeout(r, 600)); return send(401, { error: 'bad_credentials' }); }
      if (s.active === false) return send(403, { error: 'blocked' });
      s.lastSeen = Date.now(); await putStudent(s);
      return send(200, { token: sign({ r: 'student', l: login, exp: Date.now() + 30 * 24 * 3600e3 }), student: publicStudent(s), progress: await getProgress(login) });
    }

    if (action === 'me' || action === 'progress') {
      if (!authz || authz.r !== 'student') return send(401, { error: 'auth' });
      const s = await getStudent(authz.l);
      if (!s) return send(401, { error: 'auth' });
      if (s.active === false) return send(403, { error: 'blocked' });
      if (action === 'me') {
        s.lastSeen = Date.now(); await putStudent(s);
        return send(200, { student: publicStudent(s), progress: await getProgress(authz.l) });
      }
      const key = clean(b.key, 20);
      if (!/^[a-z0-9-]+$/.test(key)) return send(400, { error: 'bad_key' });
      const pkg = PKGS.includes(s.pkg) ? s.pkg : 'all';
      if (pkg !== 'all' && trackOfKey(key) !== pkg) return send(403, { error: 'not_in_package' });
      const score = Math.max(0, Math.min(1000, +b.score || 0)), total = Math.max(1, Math.min(1000, +b.total || 1));
      const p = await getProgress(authz.l);
      const prev = p[key];
      p[key] = { score, total, best: Math.max(score, prev ? prev.best || prev.score : 0), tries: (prev ? prev.tries || 1 : 0) + 1, at: Date.now() };
      await redis('SET', K_PROG + authz.l, JSON.stringify(p));
      // Әр жауапты сақтау: [сұрақ сілтемесі, таңдалған нұсқа (-1 = жауапсыз), дұрыс па]
      const ans = Array.isArray(b.answers) ? b.answers.slice(0, 60).map((x) => Array.isArray(x) ? [clean(x[0], 30), Math.max(-1, Math.min(9, parseInt(x[1], 10) || 0)), !!x[2]] : null).filter((x) => x && /^[a-z0-9-]+:\d+$/.test(x[0])) : [];
      const sec = Math.max(0, Math.min(36000, parseInt(b.seconds, 10) || 0));
      await redis('LPUSH', K_ATT + authz.l, JSON.stringify({ key, score, total, sec, at: Date.now(), ans }));
      await redis('LTRIM', K_ATT + authz.l, 0, 199);
      return send(200, { progress: p });
    }

    return send(404, { error: 'unknown' });
  } catch (e) {
    return send(500, { error: 'server', detail: String(e.message || e).slice(0, 200) });
  }
};
