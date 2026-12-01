/**
 * Staff sign-in.
 *
 * Cloudflare Access sits in front of /admin and /api/admin and signs people
 * in with a one-time code sent to their email. Access forwards a signed JWT
 * (Cf-Access-Jwt-Assertion); we verify its signature, audience, issuer and
 * expiry here rather than trusting any header, then look the email up in the
 * staff table to decide what the person may do.
 */
import { audit, type Env } from './http';

export type Role = 'admin' | 'lead';
export interface Staff {
  id: number;
  email: string;
  name: string;
  role: Role;
}

interface Jwk extends JsonWebKey {
  kid: string;
}

let certCache: { domain: string; keys: Jwk[]; fetchedAt: number } | null = null;

async function accessKeys(domain: string): Promise<Jwk[]> {
  if (certCache && certCache.domain === domain && Date.now() - certCache.fetchedAt < 3600_000) return certCache.keys;
  const res = await fetch(`https://${domain}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`Access certs: ${res.status}`);
  const { keys } = (await res.json()) as { keys: Jwk[] };
  certCache = { domain, keys, fetchedAt: Date.now() };
  return keys;
}

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function verifyAccessJwt(token: string, env: Env): Promise<string | null> {
  const parts = token.split('.');
  if (parts.length !== 3 || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const [h, p, s] = parts;
  const header = JSON.parse(new TextDecoder().decode(b64url(h)));
  const payload = JSON.parse(new TextDecoder().decode(b64url(p)));
  if (header.alg !== 'RS256') return null;

  const jwk = (await accessKeys(env.ACCESS_TEAM_DOMAIN)).find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(s), new TextEncoder().encode(`${h}.${p}`));
  if (!valid) return null;

  const now = Math.floor(Date.now() / 1000);
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(env.ACCESS_AUD)) return null;
  if (payload.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return null;
  if (typeof payload.exp !== 'number' || payload.exp < now) return null;
  return typeof payload.email === 'string' ? payload.email.toLowerCase() : null;
}

/** The signed-in email, or null. */
export async function signedInEmail(request: Request, env: Env): Promise<string | null> {
  if (env.ENVIRONMENT === 'development' && env.DEV_STAFF_EMAIL) {
    // Local testing only: lets a test pick who it is signed in as.
    return (request.headers.get('X-Dev-Staff') || env.DEV_STAFF_EMAIL).toLowerCase();
  }
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return null;
  try {
    return await verifyAccessJwt(token, env);
  } catch (err) {
    console.error('access: verification failed', err);
    return null;
  }
}

/** Looks up the staff member, creating the first admin if the table is empty. */
export async function staffFor(email: string, env: Env): Promise<Staff | null> {
  const found = await env.DB.prepare('SELECT id, email, name, role FROM staff WHERE email = ? AND active = 1')
    .bind(email)
    .first<Staff>();
  if (found) return found;

  const bootstrap = env.BOOTSTRAP_ADMIN_EMAIL?.toLowerCase();
  if (bootstrap && email === bootstrap) {
    const { n } = (await env.DB.prepare('SELECT COUNT(*) AS n FROM staff').first<{ n: number }>())!;
    if (n === 0) {
      await env.DB.prepare("INSERT INTO staff (email, name, role) VALUES (?, ?, 'admin')").bind(email, email.split('@')[0]).run();
      await audit(env.DB, email, 'staff.bootstrap', 'First admin created from BOOTSTRAP_ADMIN_EMAIL');
      return staffFor(email, env);
    }
  }
  return null;
}

/** May this staff member manage the given event? Admins: any. Leads: their own. */
export const canManageEvent = (staff: Staff, event: { lead_id: number | null; created_by: number | null }) =>
  staff.role === 'admin' || event.lead_id === staff.id || event.created_by === staff.id;
