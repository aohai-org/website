/**
 * POST /api/contact — Cloudflare Pages Function.
 *
 * Emails contact-form messages to the organisation's inbox.
 *
 * Environment variables (Cloudflare Pages → Settings → Variables):
 *   CONTACT_TO       inbox that receives messages, e.g. hello@aohai.org
 *   CONTACT_FROM     verified sender, e.g. "AOHAI website <web@aohai.org>"
 *   MAIL_PROVIDER    "resend" (default) or "console"
 *   RESEND_API_KEY   secret, when MAIL_PROVIDER is resend
 */
import { createMailer, MailerConfigError, type MailerEnv } from '@aohai/mailer';

interface Env extends MailerEnv {
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
}

const TOPICS: Record<string, string> = {
  help: 'Needs help',
  volunteer: 'Volunteer',
  partner: 'Partnership',
  media: 'Media enquiry',
  other: 'Other',
};

const LIMITS = { name: 120, replyTo: 200, message: 8000 };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r/g, '').trim().slice(0, max) : '';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'invalid_json' });
  }

  // Honeypot: real people never see this field. Pretend success to bots.
  if (clean(body.website, 200)) return json(200, { ok: true });

  const message = clean(body.message, LIMITS.message);
  if (!message) return json(422, { error: 'message_required' });
  if (body.consent !== 'on' && body.consent !== true) return json(422, { error: 'consent_required' });

  const topicKey = clean(body.topic, 20);
  const topic = TOPICS[topicKey] ?? TOPICS.other;
  const name = clean(body.name, LIMITS.name) || 'Not given (anonymous)';
  const replyTo = clean(body.replyTo, LIMITS.replyTo);
  const replyEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo) ? replyTo : undefined;

  if (!env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error('contact: CONTACT_TO or CONTACT_FROM is not set');
    return json(503, { error: 'not_configured' });
  }

  try {
    await createMailer(env).send({
      to: env.CONTACT_TO,
      from: env.CONTACT_FROM,
      replyTo: replyEmail,
      subject: `[Website] ${topic}${topicKey === 'help' ? ' — please respond' : ''}`,
      text: [
        `Topic: ${topic}`,
        `Name: ${name}`,
        `Reply to: ${replyTo || 'Not given — the sender does not want a reply'}`,
        '',
        message,
        '',
        '—',
        'Sent from the contact form on the AOHAI website.',
      ].join('\n'),
    });
  } catch (err) {
    console.error('contact: send failed', err instanceof MailerConfigError ? err.message : err);
    return json(502, { error: 'send_failed' });
  }

  return json(200, { ok: true });
};
