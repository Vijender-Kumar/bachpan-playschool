# Preschool website

Node.js, Express and EJS, with a built-in SQLite database (no separate database server). Needs Node 22.13 or newer.

    npm install
    npm run setup     # creates .env with a random admin password
    npm start         # http://localhost:3000, admin at /admin
    npm test

On Windows you can double-click `start-windows.bat` instead, which does all of this.

Your admin username and password are `ADMIN_USER` and `ADMIN_PASSWORD` in `.env`.

| Where | What |
|---|---|
| `config/site.js` | Name, contacts, statistics, social links, menus |
| `content/` | Text for home, program and inner pages |
| `public/images/` | Your pictures. A file named after its slot replaces the placeholder |
| `public/css/style.css` | Design. Brand colours are on the first lines |
| `views/` | Page templates; `views/admin/` is the admin panel |
| `src/forms.js` | Form fields and validation |
| `src/routes/` | Page, form and admin routes |
| `data/` | Database and uploads. **Back this folder up** |

Restart the server after changing `config/`, `content/` or `.env`. See `WHAT-TO-SHARE.md` for the content checklist.

## Before going live
1. Replace all placeholders and have a lawyer review the policy pages.
2. In `.env` set `NODE_ENV=production`, `SITE_URL=https://your-domain`, and `TRUST_PROXY=1` if behind nginx or a host's proxy.
3. Serve over HTTPS. Admin login needs it in production.
4. Use a host with a permanent disk for `data/`, and make sure the proxy passes on the original `Host` header.
5. Set `ALLOW_INDEXING=true` so search engines can list the site.
