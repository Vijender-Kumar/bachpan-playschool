import nodemailer from 'nodemailer';

const env = process.env;
const transport = env.SMTP_HOST && nodemailer.createTransport({
  host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 587), secure: env.SMTP_PORT === '465',
  auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
});

// The lead is already saved, so a mail failure is logged and never shown to the visitor.
export async function notify(type, lead) {
  const to = env[`MAIL_${type.toUpperCase()}`];
  if (!transport || !to) return;
  const lines = Object.entries(lead).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  try {
    await transport.sendMail({ from: env.MAIL_FROM || env.SMTP_USER, to, replyTo: lead.email, subject: `New ${type} enquiry`, text: lines.join('\n') });
  } catch (e) { console.error(`Email alert failed (${type}):`, e.message); }
}
