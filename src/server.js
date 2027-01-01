import express from 'express';
import path from 'node:path';
import { site, nav, quickLinks } from '../config/site.js';
import { headers, sameOrigin } from './security.js';
import { icon, pic, scenes, imageFor } from './art.js';
import { forms } from './forms.js';
import { richText, safeUrl } from './text.js';
import { dataDir } from './db.js';
import publicRoutes from './routes/public.js';
import formRoutes from './routes/forms.js';
import adminRoutes from './routes/admin.js';

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));
app.set('view engine', 'ejs');
app.set('views', path.resolve('views'));
Object.assign(app.locals, {
  site, nav, quickLinks, icon, pic, scenes, imageFor, forms, richText, safeUrl,
  siteUrl: (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  indexable: process.env.ALLOW_INDEXING === 'true', gtmId: process.env.GTM_ID || '', year: new Date().getFullYear(), v: Date.now().toString(36),
});

app.use(headers);
app.use(express.static('public', { maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
app.use('/vendor/roboto', express.static('node_modules/@fontsource/roboto', { maxAge: '30d' }));
app.use('/uploads', express.static(path.join(dataDir, 'uploads/images'), { maxAge: '7d' }));
app.use(sameOrigin);
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use((req, res, next) => { res.locals.path = req.path; next(); });

app.use('/api', formRoutes);
app.use('/admin', adminRoutes);
app.use('/', publicRoutes);

app.use((req, res) => res.status(404).render('message', { title: 'Page not found', text: 'That page has wandered off. Let us take you back.' }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || 500;
  if (status >= 500) console.error(err);
  const text = status === 413 ? 'That file is too large.' : 'Something went wrong. Please try again.';
  if (req.path.startsWith('/api')) return res.status(status).json({ ok: false, message: text });
  res.status(status).render('message', { title: 'Sorry', text });
});

if (process.env.NODE_ENV !== 'test') {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Website: http://localhost:${port}   Admin: http://localhost:${port}/admin`));
}
