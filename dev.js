const crypto = require('crypto');
const { sign, send, wrap, limit, body } = require('./_lib');

const sha = (t) => crypto.createHash('sha256').update(String(t)).digest();

module.exports = wrap(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Method not allowed' });
  if (!(await limit(req, 'dev', 10, 600))) return send(res, 429, { ok: false, error: 'Terlalu banyak percobaan.' });
  const real = process.env.DEV_PASSWORD;
  if (!real) return send(res, 500, { ok: false, error: 'DEV_PASSWORD belum diset di Vercel.' });
  if (!crypto.timingSafeEqual(sha(body(req).password || ''), sha(real))) return send(res, 401, { ok: false, error: 'Password salah.' });
  send(res, 200, { ok: true, token: sign({ r: 'dev' }, 6 * 3600e3) });
});
