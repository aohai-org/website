/** GET /api/admin/audit — recent activity (admins only). */
import type { Staff } from '../../_lib/auth';
import { fail, ok, type Env } from '../../_lib/http';

export const onRequestGet: PagesFunction<Env, string, { staff: Staff }> = async ({ env, data: { staff } }) => {
  if (staff.role !== 'admin') return fail(403, 'admins_only');
  const { results } = await env.DB.prepare('SELECT actor, action, detail, at FROM audit_log ORDER BY at DESC, id DESC LIMIT 100').all();
  return ok({ entries: results });
};
