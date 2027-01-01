import { createHmac, createHash, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';

const env = process.env;
if (!env.SESSION_SECRET || !env.ADMIN_PASSWORD) {
  throw new Error('SESSION_SECRET and ADMIN_PASSWORD are required. Run `npm run setup` first.');
}
const adminUser = env.ADMIN_USER || 'admin';
const sha = (s) => createHash('sha256').update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));

// Signing with the password too means changing it logs everyone out.
const sign = (v) => createHmac('sha256', env.SESSION_SECRET + env.ADMIN_PASSWORD).update(v).digest('base64url');
const COOKIE = 'admin_session';
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: env.NODE_ENV === 'production', path: '/admin' };
const SESSION_MS = 8 * 3600e3;

export const checkLogin = (user, pass) => {
  const u = same(user ?? '', adminUser);
  const p = same(pass ?? '', env.ADMIN_PASSWORD);
  return u && p;
};
export function startSession(res) {
  const exp = String(Date.now() + SESSION_MS);
  res.cookie(COOKIE, `${exp}.${sign(exp)}`, { ...cookieOptions, maxAge: SESSION_MS });
}
export const endSession = (res) => res.clearCookie(COOKIE, cookieOptions);
export function requireAdmin(req, res, next) {
  const raw = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '';
  const [exp, sig] = raw.split('.');
  if (exp && sig && same(sig, sign(exp)) && Number(exp) > Date.now()) return next();
  res.redirect('/admin/login');
}

export function headers(req, res, next) {
  const extra = env.GTM_ID ? ' https:' : '';
  res.set({
    'Content-Security-Policy': [
      "default-src 'self'", `script-src 'self'${extra}`, "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:", "font-src 'self'", `connect-src 'self'${extra}`,
      'frame-src https://www.google.com https://www.youtube-nocookie.com https://www.googletagmanager.com',
      "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'",
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  if (env.NODE_ENV === 'production') res.set('Strict-Transport-Security', 'max-age=31536000');
  next();
}

// Blocks cross-site form posts (CSRF).
export function sameOrigin(req, res, next) {
  if (req.method !== 'POST') return next();
  let ok = false;
  try { ok = new URL(req.headers.origin).host === req.headers.host; } catch { /* missing or malformed */ }
  if (ok) return next();
  res.status(403).json({ ok: false, message: 'Request blocked: wrong origin.' });
}

export function rateLimit(max, windowMs) {
  const hits = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.until < now) hits.delete(k); }, windowMs).unref();
  return (req, res, next) => {
    const now = Date.now();
    let h = hits.get(req.ip);
    if (!h || h.until < now) hits.set(req.ip, h = { n: 0, until: now + windowMs });
    if (++h.n <= max) return next();
    res.status(429).json({ ok: false, message: 'Too many attempts. Please try again in a few minutes.' });
  };
}

// Simple image captcha, each usable once. For heavy spam, swap in reCAPTCHA or Turnstile here.
const captchas = new Map();
export function newCaptcha() {
  const now = Date.now();
  for (const [k, v] of captchas) if (v.until < now || captchas.size > 5000) captchas.delete(k); else break;
  const text = Array.from({ length: 5 }, () => randomInt(10)).join('');
  const id = randomUUID();
  captchas.set(id, { text, until: now + 10 * 60e3 });
  const noise = Array.from({ length: 9 }, () =>
    `<path d="M${randomInt(150)} ${randomInt(44)}Q${randomInt(150)} ${randomInt(44)} ${randomInt(150)} ${randomInt(44)}" stroke="#e58b8b" fill="none"/>`).join('');
  const digits = [...text].map((d, i) => {
    const x = 18 + i * 27; const y = 24 + randomInt(12);
    return `<text x="${x}" y="${y}" font-size="22" font-family="monospace" font-weight="700" fill="#333" transform="rotate(${randomInt(-20, 21)} ${x} ${y})">${d}</text>`;
  }).join('');
  return { id, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 44" width="150" height="44"><rect width="150" height="44" fill="#fff"/>${noise}${digits}</svg>`, text };
}
export function useCaptcha(id, answer) {
  const c = captchas.get(id);
  captchas.delete(id);
  return !!c && c.until > Date.now() && c.text === String(answer ?? '').trim();
}
