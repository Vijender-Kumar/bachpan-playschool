import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

export const dataDir = path.resolve(process.env.DATA_DIR || 'data');
fs.mkdirSync(path.join(dataDir, 'uploads/images'), { recursive: true });
fs.mkdirSync(path.join(dataDir, 'uploads/resumes'), { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, 'site.db'));
db.exec(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS branches (
  id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  state TEXT NOT NULL, city TEXT NOT NULL, address TEXT NOT NULL DEFAULT '', pin TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', map_url TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1);
CREATE INDEX IF NOT EXISTS branches_place ON branches(state, city);
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, mobile TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'General',
  excerpt TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1, published_on TEXT NOT NULL DEFAULT (date('now')));
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL DEFAULT 'digital', outlet TEXT NOT NULL, title TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1,
  published_on TEXT NOT NULL DEFAULT (date('now')));
CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL DEFAULT (datetime('now')));
`);

// Sample rows on a brand-new database only, so every page has something to show.
const fresh = db.prepare('PRAGMA user_version').get().user_version === 0;
if (fresh) {
  const b = db.prepare('INSERT INTO branches (code,name,state,city,address,pin) VALUES (?,?,?,?,?,?)');
  [['SAMPLE01', 'Delhi', 'Delhi', '110001'], ['SAMPLE02', 'Maharashtra', 'Mumbai', '400001'],
    ['SAMPLE03', 'Maharashtra', 'Pune', '411001'], ['SAMPLE04', 'Karnataka', 'Bengaluru', '560001'],
    ['SAMPLE05', 'Uttar Pradesh', 'Lucknow', '226001'], ['SAMPLE06', 'Gujarat', 'Ahmedabad', '380001'],
  ].forEach(([code, state, city, pin]) => b.run(code, `Sample Branch ${city}`, state, city, `Sample address, ${city}`, pin));

  const p = db.prepare('INSERT INTO posts (slug,title,category,excerpt,body) VALUES (?,?,?,?,?)');
  p.run('first-day-of-play-school', 'Getting Ready for the First Day of Play School', 'Parenting',
    'Small routines that make the first goodbye at the gate easier for everyone.',
    '## Practise short goodbyes\nLeave your child with someone they trust for an hour, and always say when you will be back.\n\n## Build a morning rhythm\n- Wake up at the same time each day\n- Let your child choose between two outfits\n- Pack the bag together\n\n## Keep the farewell brief\nA hug, a smile and **one** clear goodbye works better than a long one.');
  p.run('rainy-day-indoor-games', 'Five Indoor Games for a Rainy Day', 'Activities',
    'Low-mess ideas that use things you already have at home.',
    '## Try these\n- Sock-pair memory match\n- Cushion stepping stones\n- Kitchen-spoon orchestra\n- Shadow animals on the wall\n- Post-a-letter with an old shoebox\n\nEach one builds attention, movement or language while it feels like pure play.');
  p.run('talking-about-feelings', 'Helping Little Ones Talk About Big Feelings', 'Parenting',
    'Naming an emotion is the first step to managing it.',
    '## Name it first\nSay what you see: "You look upset that the tower fell."\n\n## Offer two choices\nA cuddle or a quiet corner? Choices give children back some control.\n\n## Read about it\nPicture books make it safe to talk about anger, fear and jealousy.');

  const m = db.prepare('INSERT INTO media (kind,outlet,title) VALUES (?,?,?)');
  m.run('digital', 'Sample outlet', 'Sample headline: add real coverage in the admin panel');
  m.run('print', 'Sample newspaper', 'Sample clipping: upload a scan in the admin panel');
  db.exec('PRAGMA user_version = 1');
}
