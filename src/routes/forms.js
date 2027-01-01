import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { db, dataDir } from '../db.js';
import { forms, validate } from '../forms.js';
import { newCaptcha, useCaptcha, rateLimit } from '../security.js';
import { notify } from '../mailer.js';

const r = Router();
const limit = rateLimit(20, 10 * 60e3);

r.get('/states', (req, res) => res.json(db.prepare('SELECT DISTINCT state v FROM branches WHERE active=1 ORDER BY state').all().map((x) => [x.v, x.v])));
r.get('/cities', (req, res) => {
  const state = req.query.state ? String(req.query.state) : null;
  res.json(db.prepare('SELECT DISTINCT city v FROM branches WHERE active=1 AND (? IS NULL OR state=?) ORDER BY city').all(state, state).map((x) => [x.v, x.v]));
});
r.get('/branches', (req, res) => res.json(db.prepare('SELECT code,name FROM branches WHERE active=1 AND state=? AND city=? ORDER BY name').all(String(req.query.state || ''), String(req.query.city || '')).map((x) => [x.code, x.name])));
r.get('/captcha', rateLimit(120, 10 * 60e3), (req, res) => {
  const { id, svg } = newCaptcha();
  res.set('Cache-Control', 'no-store').json({ id, svg });
});

r.post('/subscribe', limit, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(422).json({ ok: false, message: 'Enter a valid email address.' });
  db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').run(email);
  res.json({ ok: true, message: 'Thank you for subscribing!' });
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
// Checks the file's real contents, not just its name.
const signatures = { '.pdf': '25504446', '.doc': 'd0cf11e0', '.docx': '504b0304' };

r.post('/enquiry/:kind', limit, upload.single('resume'), async (req, res) => {
  const { kind } = req.params;
  if (!Object.hasOwn(forms, kind)) return res.status(404).json({ ok: false, message: 'Unknown form.' });
  if (req.body?.website) return res.json({ ok: true, message: 'Thank you!' }); // hidden field: only bots fill it
  const { values, errors } = validate(kind, req.body || {}, req.file);
  const ext = req.file ? path.extname(req.file.originalname).toLowerCase() : '';
  if (req.file && (!signatures[ext] || req.file.buffer.subarray(0, 4).toString('hex') !== signatures[ext])) errors.resume = 'Use a PDF, DOC or DOCX file.';
  if (!Object.keys(errors).length && !useCaptcha(req.body.captcha_id, req.body.captcha)) errors.captcha = 'The code did not match. Please try the new one.';
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors, message: 'Please check the highlighted fields.' });

  const { name, email, mobile, ...rest } = values;
  if (kind === 'career') {
    rest.resume = randomUUID() + ext;
    await fs.writeFile(path.join(dataDir, 'uploads/resumes', rest.resume), req.file.buffer);
  }
  rest.consent = 'yes';
  db.prepare('INSERT INTO leads (type,name,email,mobile,data) VALUES (?,?,?,?,?)').run(kind, name, email, mobile, JSON.stringify(rest));
  notify(kind, values);
  res.json({ ok: true, message: 'Thank you! We have received your details and will contact you soon.' });
});
export default r;
