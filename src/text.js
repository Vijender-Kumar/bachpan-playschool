export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
export const safeUrl = (u) => (/^(https?:\/\/|\/(?!\/))/i.test(u || '') ? u : '');

// Small, safe formatter for blog posts: ## heading, - list, **bold**, [text](link)
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2">$1</a>');
export function richText(src) {
  const out = []; let list = [];
  const flush = () => { if (list.length) out.push(`<ul>${list.join('')}</ul>`); list = []; };
  for (const line of String(src).split(/\r?\n/)) {
    if (/^- /.test(line)) { list.push(`<li>${inline(line.slice(2))}</li>`); continue; }
    flush();
    if (/^### /.test(line)) out.push(`<h3>${inline(line.slice(4))}</h3>`);
    else if (/^## /.test(line)) out.push(`<h2>${inline(line.slice(3))}</h2>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  flush();
  return out.join('\n');
}

export function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  const [head = [], ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim().toLowerCase(), (r[i] ?? '').trim()])));
}
// A leading = + - @ would run as a formula in Excel, so it gets a quote in front.
export const toCsv = (rows) => '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/^([=+\-@\t])/, "'$1").replace(/"/g, '""')}"`).join(',')).join('\r\n');
