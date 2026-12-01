/**
 * PATCH /api/admin/volunteers/:id — approve or decline a volunteer.
 * Event volunteers: the event's lead or an admin. General volunteers: admins.
 */
import { canManageEvent, type Staff } from '../../../_lib/auth';
import { audit, fail, nowIso, ok, readBody, text, type Env } from '../../../_lib/http';
import type { EventRow } from '../../../_lib/events';

export const onRequestPatch: PagesFunction<Env, 'id', { staff: Staff }> = async ({ env, params, request, data: { staff } }) => {
  const body = await readBody(request);
  const status = text(body?.status, 20);
  if (!['pending', 'approved', 'declined'].includes(status)) return fail(422, 'invalid', { status: 'invalid' });

  const vol = await env.DB.prepare('SELECT id, event_id, name FROM volunteers WHERE id = ?')
    .bind(Number(params.id))
    .first<{ id: number; event_id: number | null; name: string }>();
  if (!vol) return fail(404, 'not_found');

  if (vol.event_id === null) {
    if (staff.role !== 'admin') return fail(403, 'admins_only');
  } else {
    const ev = await env.DB.prepare('SELECT lead_id, created_by FROM events WHERE id = ?').bind(vol.event_id).first<EventRow>();
    if (!ev || !canManageEvent(staff, ev)) return fail(403, 'not_your_event');
  }

  await env.DB.prepare('UPDATE volunteers SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?')
    .bind(status, staff.id, nowIso(), vol.id)
    .run();
  await audit(env.DB, staff.email, `volunteer.${status}`, `#${vol.id} ${vol.name}${vol.event_id ? ` for event #${vol.event_id}` : ''}`);
  return ok();
};
