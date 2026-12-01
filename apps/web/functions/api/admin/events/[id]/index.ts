/**
 * GET /api/admin/events/:id — one event with private fields.
 * PUT /api/admin/events/:id — update it.
 * Leads may only see and change their own events.
 */
import { canManageEvent, type Staff } from '../../../../_lib/auth';
import { audit, fail, ok, readBody, type Env } from '../../../../_lib/http';
import { parseEvent } from '../../../../_lib/event-input';
import { ADMIN_EVENT_SELECT, adminEvent } from '../../../../_lib/admin-events';
import type { EventRow } from '../../../../_lib/events';

type Fn = PagesFunction<Env, 'id', { staff: Staff }>;

export async function loadManagedEvent(env: Env, id: string, staff: Staff) {
  const row = await env.DB.prepare(`${ADMIN_EVENT_SELECT} WHERE e.id = ?`).bind(Number(id)).first<EventRow>();
  if (!row) return { error: fail(404, 'not_found') };
  if (!canManageEvent(staff, row)) return { error: fail(403, 'not_your_event') };
  return { row };
}

export const onRequestGet: Fn = async ({ env, params, data: { staff } }) => {
  const { row, error } = await loadManagedEvent(env, String(params.id), staff);
  return error ?? ok({ event: adminEvent(row!) });
};

export const onRequestPut: Fn = async ({ env, params, request, data: { staff } }) => {
  const { row, error } = await loadManagedEvent(env, String(params.id), staff);
  if (error) return error;
  const body = await readBody(request);
  if (!body) return fail(400, 'invalid_json');
  const { value: v, errors } = parseEvent(body);
  if (!v) return fail(422, 'invalid', errors);
  if (staff.role !== 'admin') v.lead_id = row!.lead_id;

  await env.DB.prepare(
    `UPDATE events SET title = ?, summary = ?, description = ?, starts_at = ?, ends_at = ?, venue = ?, address = ?,
       status = ?, rsvp_open = ?, volunteers_open = ?, attendee_limit = ?, volunteers_needed = ?,
       whatsapp_group_url = ?, lead_id = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
     WHERE id = ?`,
  )
    .bind(v.title, v.summary, v.description, v.starts_at, v.ends_at, v.venue, v.address, v.status, v.rsvp_open,
      v.volunteers_open, v.attendee_limit, v.volunteers_needed, v.whatsapp_group_url, v.lead_id, row!.id)
    .run();
  await audit(env.DB, staff.email, 'event.update', `#${row!.id} ${v.title} (${v.status})`);
  return ok();
};
