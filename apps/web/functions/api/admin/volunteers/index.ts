/** GET /api/admin/volunteers — general volunteer offers (admins only). */
import type { Staff } from '../../../_lib/auth';
import { fail, ok, type Env } from '../../../_lib/http';

export const onRequestGet: PagesFunction<Env, string, { staff: Staff }> = async ({ env, data: { staff } }) => {
  if (staff.role !== 'admin') return fail(403, 'admins_only');
  const { results } = await env.DB.prepare(
    `SELECT id, name, phone, email, note, status, created_at AS createdAt FROM volunteers
     WHERE event_id IS NULL ORDER BY status = 'pending' DESC, created_at DESC`,
  ).all();
  return ok({ volunteers: results });
};
