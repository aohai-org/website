/**
 * Deletes personal data we no longer need, at most once a day.
 *
 * - RSVPs and event volunteers: RETENTION_DAYS (default 30) after the event ends.
 * - Declined general volunteers: RETENTION_DAYS after they were declined.
 * Approved general volunteers stay, since they form the volunteer pool.
 *
 * Each run is written to the audit log, so the staff area shows when the
 * clean-up last ran and what it removed.
 */
import { audit, nowIso, type Env } from './http';

export async function runCleanupIfDue(env: Env): Promise<void> {
  const last = await env.DB.prepare("SELECT at FROM audit_log WHERE action = 'cleanup' ORDER BY at DESC LIMIT 1").first<{ at: string }>();
  if (last && Date.now() - Date.parse(last.at) < 24 * 3600_000) return;

  const days = Math.max(1, Number(env.RETENTION_DAYS) || 30);
  const cutoff = new Date(Date.now() - days * 24 * 3600_000).toISOString();
  const ended = `SELECT id FROM events WHERE COALESCE(ends_at, starts_at) < ?1`;

  const [r, v, g] = await env.DB.batch([
    env.DB.prepare(`DELETE FROM rsvps WHERE event_id IN (${ended})`).bind(cutoff),
    env.DB.prepare(`DELETE FROM volunteers WHERE event_id IN (${ended})`).bind(cutoff),
    env.DB.prepare(`DELETE FROM volunteers WHERE event_id IS NULL AND status = 'declined' AND reviewed_at < ?1`).bind(cutoff),
  ]);
  const removed = `${r.meta.changes} RSVPs, ${v.meta.changes} event volunteers, ${g.meta.changes} declined volunteers; kept ${days} days`;
  await audit(env.DB, 'system', 'cleanup', `${removed} (${nowIso()})`);
}
