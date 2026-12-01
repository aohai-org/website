/**
 * GET  /api/admin/staff — staff list (all staff may read it, to pick event leads).
 * POST /api/admin/staff — add staff (admins only).
 */
import type { Staff } from '../../../_lib/auth';
import { audit, fail, isEmail, ok, readBody, text, type Env } from '../../../_lib/http';

type Fn = PagesFunction<Env, string, { staff: Staff }>;

export const onRequestGet: Fn = async ({ env }) => {
  const { results } = await env.DB.prepare('SELECT id, email, name, role, active FROM staff ORDER BY active DESC, name').all();
  return ok({ staff: results });
};

export const onRequestPost: Fn = async ({ env, request, data: { staff } }) => {
  if (staff.role !== 'admin') return fail(403, 'admins_only');
  const body = await readBody(request);
  const email = text(body?.email, 200).toLowerCase();
  const name = text(body?.name, 120);
  const role = text(body?.role, 10);
  const errors: Record<string, string> = {};
  if (!isEmail(email)) errors.email = 'invalid';
  if (!name) errors.name = 'required';
  if (!['admin', 'lead'].includes(role)) errors.role = 'invalid';
  if (Object.keys(errors).length) return fail(422, 'invalid', errors);

  const exists = await env.DB.prepare('SELECT id FROM staff WHERE email = ?').bind(email).first();
  if (exists) return fail(409, 'exists', { email: 'exists' });
  await env.DB.prepare('INSERT INTO staff (email, name, role) VALUES (?, ?, ?)').bind(email, name, role).run();
  await audit(env.DB, staff.email, 'staff.add', `${name} <${email}> as ${role}`);
  return ok();
};
