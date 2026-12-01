/**
 * GET  /api/admin/events — events this staff member can manage.
 * POST /api/admin/events — create an event. Leads become the event's lead.
 */
import type { Staff } from '../../../_lib/auth';
import { audit, fail, ok, readBody, type Env } from '../../../_lib/http';
import { slugify } from '../../../_lib/events';
import { parseEvent } from '../../../_lib/event-input';
import { ADMIN_EVENT_SELECT, adminEvent } from '../../../_lib/admin-events';

type Fn = PagesFunction<Env, string, { staff: Staff }>;

export const onRequestGet: Fn = async ({ env, data: { staff } }) => {
  const where = staff.role === 'admin' ? '' : 'WHERE e.lead_id = ?1 OR e.created_by = ?1';
  const stmt = env.DB.prepare(`${ADMIN_EVENT_SELECT} ${where} ORDER BY e.starts_at DESC`);
  const { results } = await (staff.role === 'admin' ? stmt : stmt.bind(staff.id)).all();
  return ok({ events: results.map((r) => adminEvent(r as never)) });
};

export const onRequestPost: Fn = async ({ env, request, data: { staff } }) => {
  const body = await readBody(request);
  if (!body) return fail(400, 'invalid_json');
  const { value, errors } = parseEvent(body);
  if (!value) return fail(422, 'invalid', errors);
  // Only admins may hand an event to someone else.
  if (staff.role !== 'admin') value.lead_id = staff.id;

  let slug = slugify(value.title);
  const taken = await env.DB.prepare('SELECT COUNT(*) AS n FROM events WHERE slug = ? OR slug LIKE ?')
    .bind(slug, `${slug}-%`)
    .first<{ n: number }>();
  if (taken && taken.n > 0) slug = `${slug}-${taken.n + 1}`;

  const v = value;
  const res = await env.DB.prepare(
    `INSERT INTO events (slug, title, summary, description, starts_at, ends_at, venue, address, status, rsvp_open,
       volunteers_open, attendee_limit, volunteers_needed, whatsapp_group_url, lead_id, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(slug, v.title, v.summary, v.description, v.starts_at, v.ends_at, v.venue, v.address, v.status, v.rsvp_open,
      v.volunteers_open, v.attendee_limit, v.volunteers_needed, v.whatsapp_group_url, v.lead_id, staff.id)
    .run();
  const id = res.meta.last_row_id;
  await audit(env.DB, staff.email, 'event.create', `#${id} ${v.title} (${v.status})`);
  return ok({ id, slug });
};
