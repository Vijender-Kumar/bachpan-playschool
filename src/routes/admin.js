import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { db, dataDir } from '../db.js';
import { checkLogin, startSession, endSession, requireAdmin, rateLimit } from '../security.js';
import { slugify, parseCsv, toCsv, safeUrl } from '../text.js';

const r = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } });
const STATUSES = ['new', 'contacted', 'visit booked', 'converted', 'closed'];
const TYPES = ['admission', 'franchise', 'contact', 'career'];

// Each table's editable fields. The list and edit screens are generated from this.
const tables = {
  branches: {
    title: 'Branches', show: ['code', 'name', 'city', 'state'],
    fields: [['code', 'School code', 1], ['name', 'Name', 1], ['state', 'State', 1], ['city', 'City', 1], ['address', 'Address'], ['pin', 'PIN code'], ['phone', 'Phone'], ['email', 'Email'], ['map_url', 'Google Maps link', 0, 'url'], ['active', 'Show on website', 0, 'checkbox']],
  },
  posts: {
    title: 'Blog posts', show: ['title', 'category', 'published_on'],
    fields: [['title', 'Title', 1], ['slug', 'Web address (blank = from title)'], ['category', 'Category', 1], ['excerpt', 'Short summary'], ['body', 'Article: ## heading, - list item, **bold**, [text](https://link)', 1, 'textarea'], ['image', 'Cover image', 0, 'image'], ['published_on', 'Publish date', 1, 'date'], ['active', 'Show on website', 0, 'checkbox']],
  },
  media: {
    title: 'Media coverage', show: ['outlet', 'title', 'kind', 'published_on'],
    fields: [['kind', 'Type', 1, 'select', ['digital', 'print']], ['outlet', 'Newspaper or website', 1], ['title', 'Headline', 1], ['url', 'Article link', 0, 'url'], ['image', 'Scan or image', 0, 'image'], ['published_on', 'Date', 1, 'date'], ['active', 'Show on website', 0, 'checkbox']],
  },
};

r.use((req, res, next) => { res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }); res.locals.tables = tables; next(); });
r.get('/login', (req, res) => res.render('admin/login', { error: '' }));
r.post('/login', rateLimit(8, 15 * 60e3), (req, res) => {
  if (!checkLogin(req.body?.user, req.body?.password)) return res.status(401).render('admin/login', { error: 'Wrong username or password.' });
  startSession(res); res.redirect('/admin');
});
r.use(requireAdmin);
r.post('/logout', (req, res) => { endSession(res); res.redirect('/admin/login'); });

r.get('/', (req, res) => res.render('admin/dashboard', {
  counts: TYPES.map((t) => ({ t, ...db.prepare("SELECT count(*) total, coalesce(sum(status='new'),0) fresh FROM leads WHERE type=?").get(t) })),
  content: Object.entries(tables).map(([k, t]) => ({ k, title: t.title, n: db.prepare(`SELECT count(*) n FROM ${k}`).get().n })),
  subs: db.prepare('SELECT count(*) n FROM subscribers').get().n,
}));

const leadRows = (type) => db.prepare('SELECT * FROM leads WHERE type=? ORDER BY id DESC').all(type).map((l) => ({ ...l, data: JSON.parse(l.data) }));
r.param('type', (req, res, next, t) => (TYPES.includes(t) ? next() : next('router')));
r.get('/leads/:type', (req, res) => res.render('admin/leads', { type: req.params.type, types: TYPES, statuses: STATUSES, leads: leadRows(req.params.type).slice(0, 500) }));
const sendCsv = (res, name, rows) => res.attachment(name).type('text/csv').send(toCsv(rows));
r.get('/leads/:type/export', (req, res) => {
  const rows = leadRows(req.params.type);
  const keys = [...new Set(rows.flatMap((l) => Object.keys(l.data)))];
  sendCsv(res, `${req.params.type}-leads.csv`, [['date (UTC)', 'status', 'name', 'email', 'mobile', ...keys], ...rows.map((l) => [l.created_at, l.status, l.name, l.email, l.mobile, ...keys.map((k) => l.data[k])])]);
});
r.post('/leads/:type/:id', (req, res) => {
  const { type, id } = req.params;
  if (STATUSES.includes(req.body?.status)) db.prepare('UPDATE leads SET status=? WHERE id=? AND type=?').run(req.body.status, id, type);
  res.redirect(`/admin/leads/${type}`);
});
r.post('/leads/:type/:id/delete', (req, res) => {
  const { type, id } = req.params;
  const lead = db.prepare('SELECT data FROM leads WHERE id=? AND type=?').get(id, type);
  const file = lead && JSON.parse(lead.data).resume;
  if (file) fs.rmSync(path.join(dataDir, 'uploads/resumes', path.basename(file)), { force: true });
  db.prepare('DELETE FROM leads WHERE id=? AND type=?').run(id, type);
  res.redirect(`/admin/leads/${type}`);
});
r.get('/resume/:file', (req, res, next) => res.download(path.basename(req.params.file), { root: path.join(dataDir, 'uploads/resumes') }, (e) => e && next(e)));
r.get('/subscribers/export', (req, res) => sendCsv(res, 'subscribers.csv', [['email', 'date (UTC)'], ...db.prepare('SELECT email,created_at FROM subscribers ORDER BY id').all().map((s) => [s.email, s.created_at])]));

// Branch list import. Rows with an existing code are updated.
const csvCols = ['code', 'name', 'state', 'city', 'address', 'pin', 'phone', 'email', 'map_url'];
r.get('/branches/template', (req, res) => sendCsv(res, 'branches-template.csv', [csvCols, ['BR001', 'Branch name', 'Delhi', 'Delhi', 'Full address', '110001', '', '', '']]));
r.post('/branches/import', upload.single('csv'), (req, res) => {
  const rows = req.file ? parseCsv(req.file.buffer.toString('utf8')) : [];
  const stmt = db.prepare(`INSERT INTO branches (${csvCols.join()}) VALUES (${csvCols.map(() => '?').join()}) ON CONFLICT(code) DO UPDATE SET ${csvCols.slice(1).map((c) => `${c}=excluded.${c}`).join()}`);
  let done = 0; const skipped = [];
  db.exec('BEGIN');
  try {
    rows.forEach((row, i) => {
      if (!row.code || !row.name || !row.state || !row.city) return skipped.push(i + 2);
      stmt.run(...csvCols.map((c) => (c === 'map_url' ? safeUrl(row[c]) : row[c] || ''))); done++;
    });
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  const note = `${done} branches imported.` + (skipped.length ? ` Skipped rows missing code, name, state or city: ${skipped.slice(0, 20).join(', ')}${skipped.length > 20 ? '…' : ''}` : '');
  res.redirect('/admin/branches?note=' + encodeURIComponent(note));
});

r.param('table', (req, res, next, t) => { if (!Object.hasOwn(tables, t)) return next('router'); req.t = { key: t, ...tables[t] }; next(); });
r.get('/:table', (req, res) => res.render('admin/list', { t: req.t, note: String(req.query.note || ''), rows: db.prepare(`SELECT * FROM ${req.t.key} ORDER BY id DESC`).all() }));
r.get('/:table/new', (req, res) => res.render('admin/edit', { t: req.t, error: '', row: { active: 1, published_on: new Date().toISOString().slice(0, 10) } }));
r.get('/:table/:id', (req, res, next) => {
  const row = db.prepare(`SELECT * FROM ${req.t.key} WHERE id=?`).get(req.params.id);
  return row ? res.render('admin/edit', { t: req.t, error: '', row }) : next();
});

const imageTypes = [['.jpg', /^ffd8ff/], ['.png', /^89504e47/], ['.webp', /^52494646.{8}57454250/]];
r.post('/:table/:id', upload.single('image'), (req, res) => {
  const { t, body = {} } = req; const isNew = req.params.id === 'new';
  const row = {}; let error = '';
  for (const [name, label, required, type, options] of t.fields) {
    if (type === 'image') continue;
    let v = type === 'checkbox' ? (body[name] ? 1 : 0) : String(body[name] ?? '').trim();
    if (type === 'url' && v && !safeUrl(v)) error = `${label} must start with http:// or https://`;
    if (type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) error = `${label} is not valid.`;
    if (options && !options.includes(v)) error = `Choose a ${label.toLowerCase()}.`;
    if (required && !v) error = `${label} is required.`;
    row[name] = v;
  }
  if (t.key === 'posts') row.slug = slugify(row.slug || row.title) || randomUUID().slice(0, 8);
  if (req.file && !error) {
    const ext = imageTypes.find(([, re]) => re.test(req.file.buffer.subarray(0, 12).toString('hex')))?.[0];
    if (!ext) error = 'Use a JPG, PNG or WebP image.';
    else { const f = randomUUID() + ext; fs.writeFileSync(path.join(dataDir, 'uploads/images', f), req.file.buffer); row.image = `/uploads/${f}`; }
  }
  if (!error) {
    const cols = Object.keys(row);
    try {
      if (isNew) db.prepare(`INSERT INTO ${t.key} (${cols.join()}) VALUES (${cols.map(() => '?').join()})`).run(...Object.values(row));
      else db.prepare(`UPDATE ${t.key} SET ${cols.map((c) => `${c}=?`).join()} WHERE id=?`).run(...Object.values(row), req.params.id);
      return res.redirect(`/admin/${t.key}?note=Saved.`);
    } catch (e) {
      if (!/UNIQUE/.test(e.message)) throw e;
      error = t.key === 'posts' ? 'Another post already uses that web address.' : 'Another branch already uses that code.';
    }
  }
  res.status(422).render('admin/edit', { t, error, row: { ...row, id: isNew ? undefined : req.params.id } });
});
r.post('/:table/:id/delete', (req, res) => { db.prepare(`DELETE FROM ${req.t.key} WHERE id=?`).run(req.params.id); res.redirect(`/admin/${req.t.key}?note=Deleted.`); });
export default r;
