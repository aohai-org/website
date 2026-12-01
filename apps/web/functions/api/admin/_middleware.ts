/**
 * Every /api/admin request: require a signed-in, active staff member.
 * The staff record is passed on in `data.staff`.
 */
import { signedInEmail, staffFor, type Staff } from '../../_lib/auth';
import { fail, type Env } from '../../_lib/http';
import { runCleanupIfDue } from '../../_lib/retention';

export const onRequest: PagesFunction<Env, string, { staff: Staff }> = async (ctx) => {
  const email = await signedInEmail(ctx.request, ctx.env);
  if (!email) return fail(401, 'not_signed_in');
  const staff = await staffFor(email, ctx.env);
  if (!staff) return fail(403, 'not_staff');
  ctx.data.staff = staff;
  ctx.waitUntil(runCleanupIfDue(ctx.env));
  return ctx.next();
};
