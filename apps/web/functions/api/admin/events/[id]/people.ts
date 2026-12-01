/** GET /api/admin/events/:id/people — attendees and volunteers for one event. */
import type { Staff } from '../../../../_lib/auth';
import { ok, type Env } from '../../../../_lib/http';
import { loadManagedEvent } from './index';

export const onRequestGet: PagesFunction<Env, 'id', { staff: Staff }> = async ({ env, params, data: { staff } }) => {
  const { row, error } = await loadManagedEvent(env, String(params.id), staff);
  if (error) return error;
  const [rsvps, volunteers] = await env.DB.batch([
    env.DB.prepare('SELECT id, name, phone, email, created_at AS createdAt FROM rsvps WHERE event_id = ? ORDER BY created_at').bind(row!.id),
    env.DB.prepare(
      'SELECT id, name, phone, email, note, status, created_at AS createdAt FROM volunteers WHERE event_id = ? ORDER BY created_at',
    ).bind(row!.id),
  ]);
  return ok({ rsvps: rsvps.results, volunteers: volunteers.results });
};
