const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const getJson = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

// Mobile menu
const burger = document.querySelector('.burger');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', document.getElementById('nav').classList.toggle('open')));

// Hero slides
const hero = document.querySelector('.hero');
if (hero) {
  const slides = $$('.slide', hero); const dots = $$('[data-slide]', hero); const pause = hero.querySelector('[data-pause]');
  let at = 0; let hover = false; let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = (i) => {
    at = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('on', k === at); s.inert = k !== at; });
    dots.forEach((d, k) => (k === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
  };
  const label = () => { pause.textContent = stopped ? '▶' : '❚❚'; pause.setAttribute('aria-label', stopped ? 'Play slides' : 'Pause slides'); };
  dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  pause.addEventListener('click', () => { stopped = !stopped; label(); });
  hero.addEventListener('mouseenter', () => { hover = true; }); hero.addEventListener('mouseleave', () => { hover = false; });
  label(); setInterval(() => { if (!stopped && !hover && !document.hidden) show(at + 1); }, 5000);
}

// Tabs
$$('[data-tabs]').forEach((box) => {
  const tabs = $$('[role=tab]', box);
  const pick = (t) => tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); } });
  });
});

// State > City > Branch lists
async function fill(sel, url, value = '') {
  sel.length = 1;
  if (!url) return;
  try { (await getJson(url)).forEach(([v, t]) => sel.add(new Option(t, v, false, v === value))); } catch { sel.options[0].text = 'Could not load, please refresh'; }
}
function setupLists(root) {
  const [state, city, branch] = ['states', 'cities', 'branches'].map((k) => root.querySelector(`[data-load=${k}]`));
  const cityUrl = () => (!state || state.value || city.hasAttribute('data-any') ? `/api/cities?state=${encodeURIComponent(state?.value || '')}` : '');
  if (state) {
    fill(state, '/api/states', state.dataset.value).then(() => city && fill(city, cityUrl(), city.dataset.value));
    state.addEventListener('change', () => { fill(city, cityUrl()); if (branch) fill(branch, ''); });
  } else if (city) fill(city, cityUrl());
  if (branch) city.addEventListener('change', () => fill(branch, city.value && `/api/branches?state=${encodeURIComponent(state.value)}&city=${encodeURIComponent(city.value)}`));
}

// Captcha
async function captcha(form) {
  const box = form.querySelector('[data-cap]'); if (!box) return;
  try { const c = await getJson('/api/captcha'); box.innerHTML = c.svg; form.elements.captcha_id.value = c.id; form.elements.captcha.value = ''; } catch { box.textContent = 'Could not load the code'; }
}
const ready = new WeakSet();
const prepare = (root) => $$('form', root).forEach((f) => { if (!ready.has(f)) { ready.add(f); setupLists(f); captcha(f); } });
prepare(document.getElementById('main'));

// Side panels load their lists and captcha only when opened
$$('[data-panel]').forEach((b) => b.addEventListener('click', () => { const d = document.getElementById(b.dataset.panel); prepare(d); d.showModal(); }));
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
$$('[data-refresh]').forEach((b) => b.addEventListener('click', () => captcha(b.form)));

// Form submit
$$('[data-form]').forEach((form) => form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = form.querySelector('[data-msg]'); const btn = form.querySelector('.btn');
  const body = form.enctype === 'multipart/form-data' ? new FormData(form) : new URLSearchParams(new FormData(form));
  btn.disabled = true; msg.textContent = 'Sending…'; msg.className = 'msg wide';
  let res;
  try { res = await (await fetch(form.action, { method: 'POST', body })).json(); } catch { res = { ok: false, message: 'Could not send. Please check your connection and try again.' }; }
  btn.disabled = false; msg.textContent = res.message; msg.classList.add(res.ok ? 'good' : 'bad');
  $$('[data-err]', form).forEach((p) => {
    const text = res.errors?.[p.dataset.err] || ''; p.textContent = text;
    const field = form.elements[p.dataset.err]; if (field) text ? field.setAttribute('aria-invalid', 'true') : field.removeAttribute('aria-invalid');
  });
  if (res.ok) { form.reset(); window.dataLayer?.push({ event: 'lead_submitted', form: form.getAttribute('action') }); } else form.querySelector('[aria-invalid=true]')?.focus();
  if (res.ok || res.errors?.captcha) captcha(form);
}));
