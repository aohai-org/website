/** PATCH /api/admin/staff/:id — change role or deactivate (admins only). */
import type { Staff } from '../../../_lib/auth';
import { audit, fail, ok, readBody, text, type Env } from '../../../_lib/http';

export const onRequestPatch: PagesFunction<Env, 'id', { staff: Staff }> = async ({ env, params, request, data: { staff } }) => {
  if (staff.role !== 'admin') return fail(403, 'admins_only');
  const id = Number(params.id);
  const body = await readBody(request);
  const role = body?.role === undefined ? null : text(body.role, 10);
  const active = body?.active === undefined ? null : body.active ? 1 : 0;
  if (role !== null && !['admin', 'lead'].includes(role)) return fail(422, 'invalid', { role: 'invalid' });

  const target = await env.DB.prepare('SELECT id, email, role, active FROM staff WHERE id = ?').bind(id).first<{ id: number; email: string; role: string; active: number }>();
  if (!target) return fail(404, 'not_found');

  // Never leave the organisation without an active admin.
  const losesAdmin = target.role === 'admin' && target.active === 1 && (role === 'lead' || active === 0);
  if (losesAdmin) {
    const { n } = (await env.DB.prepare("SELECT COUNT(*) AS n FROM staff WHERE role = 'admin' AND active = 1").first<{ n: number }>())!;
    if (n <= 1) return fail(409, 'last_admin');
  }

  await env.DB.prepare('UPDATE staff SET role = COALESCE(?, role), active = COALESCE(?, active) WHERE id = ?').bind(role, active, id).run();
  await audit(env.DB, staff.email, 'staff.update', `${target.email}${role ? ` role=${role}` : ''}${active !== null ? ` active=${active}` : ''}`);
  return ok();
};
