/**
 * Provider-agnostic email sending.
 *
 * The site only depends on `Mailer`. Each provider is a small adapter, so
 * moving from one email service to another means adding an adapter and
 * changing the MAIL_PROVIDER environment variable, nothing else.
 */

export interface Email {
  to: string;
  from: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export interface Mailer {
  send(email: Email): Promise<void>;
}

export interface MailerEnv {
  MAIL_PROVIDER?: string;
  RESEND_API_KEY?: string;
}

export class MailerConfigError extends Error {}

/** Resend (https://resend.com). Needs RESEND_API_KEY. */
export function resendMailer(apiKey: string): Mailer {
  return {
    async send(email) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: email.from,
          to: [email.to],
          subject: email.subject,
          text: email.text,
          reply_to: email.replyTo,
        }),
      });
      if (!res.ok) throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
    },
  };
}

/** Logs instead of sending. Used for local development. */
export const consoleMailer: Mailer = {
  async send(email) {
    console.log('[mailer:console]', JSON.stringify(email, null, 2));
  },
};

export function createMailer(env: MailerEnv): Mailer {
  switch ((env.MAIL_PROVIDER ?? 'resend').toLowerCase()) {
    case 'resend':
      if (!env.RESEND_API_KEY) throw new MailerConfigError('RESEND_API_KEY is not set');
      return resendMailer(env.RESEND_API_KEY);
    case 'console':
      return consoleMailer;
    default:
      throw new MailerConfigError(`Unknown MAIL_PROVIDER "${env.MAIL_PROVIDER}"`);
  }
}
