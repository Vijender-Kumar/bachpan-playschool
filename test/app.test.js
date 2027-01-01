import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'school-'));
Object.assign(process.env, { NODE_ENV: 'test', DATA_DIR: dir, ADMIN_USER: 'admin', ADMIN_PASSWORD: 'test-only', SESSION_SECRET: 'test-only' });
let server; let base; let db;
before(async () => {
  const { app } = await import('../src/server.js'); ({ db } = await import('../src/db.js'));
  await new Promise((ok) => { server = app.listen(0, ok); });
  base = `http://localhost:${server.address().port}`;
});
after(() => { server.closeAllConnections(); server.close(); db.close(); fs.rmSync(dir, { recursive: true, force: true }); });

const get = (u, h = {}) => fetch(base + u, { redirect: 'manual', headers: h });
const post = (u, body, h = {}) => fetch(base + u, { method: 'POST', redirect: 'manual', headers: { origin: base, ...h }, body: body instanceof FormData ? body : new URLSearchParams(body) });
const captcha = async () => { const c = await (await get('/api/captcha')).json(); return { captcha_id: c.id, captcha: [...c.svg.matchAll(/>(\d)<\/text>/g)].map((m) => m[1]).join('') }; };
const person = { name: 'Asha', email: 'asha@example.com', mobile: '9876543210', consent: '1' };
const admission = { ...person, program: 'Nursery', state: 'Delhi', city: 'Delhi', branch: 'SAMPLE01' };
const login = async () => (await post('/admin/login', { user: 'admin', password: 'test-only' })).headers.get('set-cookie').split(';')[0];

test('every page in the sitemap, and every internal link, works', async () => {
  const xml = await (await get('/sitemap.xml')).text();
  const todo = [...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]*)/g)].map((m) => m[1]).concat('/admission-enquiry', '/franchise-enquiry');
  assert.ok(todo.length > 25);
  const seen = new Set();
  while (todo.length) {
    const u = todo.pop().replaceAll('&amp;', '&'); if (seen.has(u)) continue; seen.add(u);
    const res = await get(u); assert.equal(res.status, 200, u);
    if (!/html/.test(res.headers.get('content-type'))) continue;
    const html = await res.text();
    assert.doesNotMatch(html, /undefined|\[object Object\]|NaN/, u);
    for (const m of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) todo.push(m[1]);
  }
});
test('old .php links redirect and unknown pages are 404', async () => {
  const r = await get('/about-us.php'); assert.equal(r.status, 301); assert.equal(r.headers.get('location'), '/about-us');
  assert.equal((await get('/index.php')).headers.get('location'), '/');
  assert.equal((await get('/nope')).status, 404);
});
test('admission enquiry: saved when valid, rejected when not', async () => {
  const bad = await post('/api/enquiry/admission', { ...admission, mobile: '123', branch: 'X' });
  assert.equal(bad.status, 422); assert.deepEqual(Object.keys((await bad.json()).errors).sort(), ['branch', 'mobile']);
  const c = await captcha();
  assert.equal((await post('/api/enquiry/admission', { ...admission, ...c })).status, 200);
  assert.ok((await (await post('/api/enquiry/admission', { ...admission, ...c })).json()).errors.captcha, 'captcha works once only');
  assert.equal(db.prepare("SELECT count(*) n FROM leads WHERE type='admission'").get().n, 1);
});
test('franchise and contact enquiries are saved', async () => {
  assert.equal((await post('/api/enquiry/franchise', { ...person, address: 'x', state: 'Goa', city: 'Panaji', ...await captcha() })).status, 200);
  assert.equal((await post('/api/enquiry/contact', { ...person, message: '<script>alert(1)</script>', ...await captcha() })).status, 200);
});
test('career form takes a real PDF and refuses a fake one', async () => {
  const send = async (bytes) => { const f = new FormData(); Object.entries({ ...person, address: 'x', state: 'Goa', city: 'Panaji', position: 'Activity Teacher', ...await captcha() }).forEach(([k, v]) => f.set(k, v)); f.set('resume', new Blob([bytes]), 'cv.pdf'); return post('/api/enquiry/career', f); };
  assert.equal((await send('MZ not a pdf')).status, 422);
  assert.equal((await send('%PDF-1.4 test')).status, 200);
  const file = JSON.parse(db.prepare("SELECT data FROM leads WHERE type='career'").get().data).resume;
  assert.equal((await get('/admin/resume/' + file)).status, 302, 'resume is private');
  assert.equal((await get('/admin/resume/' + file, { cookie: await login() })).status, 200);
});
test('cross-site posts and logged-out admin access are blocked', async () => {
  assert.equal((await post('/api/subscribe', { email: 'a@b.co' }, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await get('/admin/leads/admission')).headers.get('location'), '/admin/login');
  assert.equal((await get('/admin', { cookie: 'admin_session=9999999999999.bad' })).status, 302);
  assert.equal((await post('/admin/login', { user: 'admin', password: 'wrong' })).status, 401);
});
test('admin: leads, status, export, branches import, blog', async () => {
  const h = { cookie: await login() };
  for (const u of ['', '/leads/admission', '/leads/career', '/branches', '/posts', '/media', '/posts/new', '/branches/1', '/branches/template', '/subscribers/export']) assert.equal((await get('/admin' + u, h)).status, 200, u);
  assert.doesNotMatch(await (await get('/admin/leads/contact', h)).text(), /<script>alert/);
  await post('/admin/leads/admission/1', { status: 'contacted' }, h);
  assert.match(await (await get('/admin/leads/admission/export', h)).text(), /contacted.*Asha/);
  const csv = new FormData(); csv.set('csv', new Blob(['code,name,state,city,address\nB9,"Branch, Nine",Goa,Panaji,Road\n,missing,,,\n']), 'b.csv');
  assert.match(decodeURIComponent((await post('/admin/branches/import', csv, h)).headers.get('location')), /1 branches imported.*: 3/);
  assert.match(await (await get('/locate-school?state=Goa')).text(), /Branch, Nine/);
  assert.equal((await post('/admin/posts/new', { title: 'Hello World', category: 'News', body: '**Hi** <img src=x>', published_on: '2020-01-01', active: 'on' }, h)).status, 302);
  const html = await (await get('/blog/hello-world')).text(); assert.match(html, /<strong>Hi<\/strong> &lt;img/);
  assert.equal((await post('/admin/posts/new', { title: 'Hello World', category: 'News', body: 'x', published_on: '2020-01-01' }, h)).status, 422);
  assert.match(await (await get('/blog?s=hello')).text(), /Hello World/);
});
