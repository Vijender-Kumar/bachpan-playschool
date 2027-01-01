import { Router } from 'express';
import { db } from '../db.js';
import { site } from '../../config/site.js';
import * as home from '../../content/home.js';
import * as pages from '../../content/pages.js';
import { programs, whyUs } from '../../content/programs.js';

const r = Router();
const page = (url, view, title, desc, data = {}) => r.get(url, (req, res) => res.render(view, { title, desc, ...data }));

// Old .php addresses keep working, which protects search rankings when replacing an older PHP site.
const renamed = { 'sprout-curicullum': 'curriculum', 'term-condition': 'terms-and-conditions', index: '' };
r.get(/^\/([a-z0-9-]+)\.php$/, (req, res) => res.redirect(301, '/' + (renamed[req.params[0]] ?? req.params[0])));
r.get('/bachpan-360', (req, res) => res.redirect(301, '/parent-app'));

page('/', 'home', `${site.name} | Play School & Preschool`, site.description, { home, programs });
page('/about-us', 'about', `About Us | ${site.name}`, `The story behind ${site.name}.`, { c: pages.about });
page('/apply-for-admission', 'admission', `Admissions | ${site.name}`, 'Apply for preschool admission.', { c: pages.admission, rooms: pages.rooms, full: true });
page('/admission-enquiry', 'admission', `Admission Enquiry | ${site.name}`, 'Send an admission enquiry.', { c: pages.admission, rooms: pages.rooms, full: false });
page('/apply-for-franchise', 'franchise', `Franchise | ${site.name}`, 'Open a preschool with us.', { c: pages.franchise, home, full: true });
page('/franchise-enquiry', 'franchise', `Franchise Enquiry | ${site.name}`, 'Send a franchise enquiry.', { c: pages.franchise, home, full: false });
page('/contact-us', 'contact', `Contact Us | ${site.name}`, `Get in touch with ${site.name}.`);
page('/curriculum', 'curriculum', `Curriculum | ${site.name}`, 'How children learn with us.', { c: pages.curriculum, programs });
page('/career', 'career', `Careers | ${site.name}`, 'Join our team.');
page('/management', 'management', `Management | ${site.name}`, 'Meet our team.', { team: pages.team });
page('/parent-app', 'parent-app', `Parent App | ${site.name}`, 'Stay connected to your child\'s school day.', { features: pages.app });
for (const p of programs) page(`/${p.slug}`, 'program', `${p.name} Program | ${site.name}`, p.intro, { p, programs, whyUs });
for (const [slug, [heading, sections]] of Object.entries(pages.policies)) page(`/${slug}`, 'policy', `${heading} | ${site.name}`, heading, { heading, sections });

const list = (sql, ...a) => db.prepare(sql).all(...a);
const like = (s) => `%${s.replace(/[\\%_]/g, '\\$&')}%`;

r.get('/locate-school', (req, res) => {
  const q = Object.fromEntries(['state', 'city', 'location', 'pin', 'code'].map((k) => [k, String(req.query[k] || '').trim().slice(0, 80)]));
  const where = ['active=1']; const args = [];
  if (q.state) { where.push('state=?'); args.push(q.state); }
  if (q.city) { where.push('city=?'); args.push(q.city); }
  if (q.location) { where.push("(address LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\')"); args.push(like(q.location), like(q.location)); }
  if (q.pin) { where.push('pin=?'); args.push(q.pin); }
  if (q.code) { where.push('code=? COLLATE NOCASE'); args.push(q.code); }
  const searched = args.length > 0;
  res.render('locate', {
    title: `Find a School | ${site.name}`, desc: 'Find the branch nearest to you.', q, searched,
    states: list('SELECT DISTINCT state FROM branches WHERE active=1 ORDER BY state').map((x) => x.state),
    results: searched ? list(`SELECT * FROM branches WHERE ${where.join(' AND ')} ORDER BY city,name LIMIT 300`, ...args) : [],
  });
});
r.get('/branch/:code', (req, res, next) => {
  const b = db.prepare('SELECT * FROM branches WHERE code=? AND active=1').get(req.params.code);
  if (!b) return next();
  res.render('branch', { title: `${b.name}, ${b.city} | ${site.name}`, desc: `Contact details for ${b.name}.`, b, programs });
});

const PER_PAGE = 9;
r.get('/blog', (req, res) => {
  const s = String(req.query.s || '').trim().slice(0, 80); const cat = String(req.query.category || '').slice(0, 80);
  const where = ["active=1 AND published_on<=date('now')"]; const args = [];
  if (s) { where.push("(title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\')"); args.push(like(s), like(s)); }
  if (cat) { where.push('category=?'); args.push(cat); }
  const total = db.prepare(`SELECT count(*) n FROM posts WHERE ${where.join(' AND ')}`).get(...args).n;
  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  const pageNo = Math.min(pageCount, Math.max(1, parseInt(req.query.page, 10) || 1));
  res.render('blog', {
    title: `Blog | ${site.name}`, desc: 'Parenting tips and learning ideas.', s, cat, pageNo, pageCount, ...sidebar(),
    posts: list(`SELECT * FROM posts WHERE ${where.join(' AND ')} ORDER BY published_on DESC, id DESC LIMIT ? OFFSET ?`, ...args, PER_PAGE, (pageNo - 1) * PER_PAGE),
  });
});
const live = "active=1 AND published_on<=date('now')";
const sidebar = () => ({
  recent: list(`SELECT slug,title FROM posts WHERE ${live} ORDER BY published_on DESC, id DESC LIMIT 5`),
  categories: list(`SELECT category, count(*) n FROM posts WHERE ${live} GROUP BY category ORDER BY category`),
});
r.get('/blog/:slug', (req, res, next) => {
  const post = db.prepare(`SELECT * FROM posts WHERE slug=? AND ${live}`).get(req.params.slug);
  if (!post) return next();
  res.render('post', { title: `${post.title} | ${site.name}`, desc: post.excerpt, post, ...sidebar() });
});

for (const [url, kind, heading] of [['/media', 'digital', 'Digital Media Coverage'], ['/print-media', 'print', 'Print Media Coverage']]) {
  r.get(url, (req, res) => res.render('media', { title: `${heading} | ${site.name}`, desc: heading, heading, items: list('SELECT * FROM media WHERE kind=? AND active=1 ORDER BY published_on DESC, id DESC', kind) }));
}

r.get('/robots.txt', (req, res) => res.type('text').send(req.app.locals.indexable ? `User-agent: *\nDisallow: /admin\nSitemap: ${req.app.locals.siteUrl}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n'));
r.get('/sitemap.xml', (req, res) => {
  const urls = ['/', '/about-us', '/apply-for-admission', '/apply-for-franchise', '/locate-school', '/contact-us', '/curriculum', '/career', '/management', '/parent-app', '/media', '/print-media', '/blog',
    ...programs.map((p) => '/' + p.slug), ...Object.keys(pages.policies).map((p) => '/' + p),
    ...list('SELECT code FROM branches WHERE active=1').map((b) => '/branch/' + encodeURIComponent(b.code)),
    ...list(`SELECT slug FROM posts WHERE ${live}`).map((p) => '/blog/' + p.slug)];
  res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${req.app.locals.siteUrl}${u}</loc></url>`).join('\n')}\n</urlset>`);
});
export default r;
