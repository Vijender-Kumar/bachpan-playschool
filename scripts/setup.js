import fs from 'node:fs';
import { randomBytes } from 'node:crypto';

if (fs.existsSync('.env')) {
  console.log('.env already exists, leaving it unchanged.');
} else {
  const env = fs.readFileSync('.env.example', 'utf8')
    .replace('ADMIN_PASSWORD=', 'ADMIN_PASSWORD=' + randomBytes(12).toString('base64url'))
    .replace('SESSION_SECRET=', 'SESSION_SECRET=' + randomBytes(32).toString('hex'));
  fs.writeFileSync('.env', env);
  console.log('Created .env. Your admin login is ADMIN_USER / ADMIN_PASSWORD in that file.');
}
