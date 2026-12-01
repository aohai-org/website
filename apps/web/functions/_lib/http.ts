/** Small helpers shared by the Pages Functions. */

export interface Env {
  DB: D1Database;
  /** "development" turns on the local sign-in shortcut (DEV_STAFF_EMAIL). */
  ENVIRONMENT?: string;
  /** Cloudflare Access team domain, e.g. "aohai.cloudflareaccess.com". */
  ACCESS_TEAM_DOMAIN?: string;
  /** Audience tag of the Access application protecting /admin and /api/admin. */
  ACCESS_AUD?: string;
  /** First admin. Allowed in once while the staff table is empty. */
  BOOTSTRAP_ADMIN_EMAIL?: string;
  /** Local development only: act as this staff member. */
  DEV_STAFF_EMAIL?: string;
  /** Days after an event ends before its RSVPs and volunteers are deleted. */
  RETENTION_DAYS?: string;
}

export const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

export const ok = (body: unknown = { ok: true }) => json(200, body);
export const fail = (status: number, error: string, fields?: Record<string, string>) =>
  json(status, { error, ...(fields ? { fields } : {}) });

export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const text = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r/g, '').trim().slice(0, max) : '';

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/**
 * Normalises a phone number to digits with an optional leading +.
 * Nigerian local numbers (0803…) become +234803….
 * Returns '' when it doesn't look like a phone number.
 */
export function normalisePhone(v: string): string {
  let p = v.replace(/[\s().-]/g, '');
  if (/^0\d{10}$/.test(p)) p = `+234${p.slice(1)}`;
  if (/^234\d{10}$/.test(p)) p = `+${p}`;
  return /^\+?\d{7,15}$/.test(p) ? p : '';
}

export const nowIso = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

/** Validates the fields every sign-up form shares. */
export function personFields(body: Record<string, unknown>) {
  const name = text(body.name, 120);
  const phone = normalisePhone(text(body.phone, 40));
  const email = text(body.email, 200);
  const errors: Record<string, string> = {};
  if (!name) errors.name = 'required';
  if (!phone) errors.phone = 'invalid';
  if (!isEmail(email)) errors.email = 'invalid';
  if (body.consent !== true && body.consent !== 'on') errors.consent = 'required';
  return { name, phone, email, errors };
}

/** True when the hidden honeypot field was filled in (a bot). */
export const isBot = (body: Record<string, unknown>) => text(body.website, 200) !== '';

export async function audit(db: D1Database, actor: string, action: string, detail = '') {
  await db.prepare('INSERT INTO audit_log (actor, action, detail) VALUES (?, ?, ?)').bind(actor, action, detail).run();
}
