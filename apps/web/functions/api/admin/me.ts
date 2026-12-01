/** GET /api/admin/me — who is signed in, and when the data clean-up last ran. */
import type { Staff } from '../../_lib/auth';
import { ok, type Env } from '../../_lib/http';

export const onRequestGet: PagesFunction<Env, string, { staff: Staff }> = async ({ env, data }) => {
  const cleanup = await env.DB.prepare(
    "SELECT at, detail FROM audit_log WHERE action = 'cleanup' ORDER BY at DESC LIMIT 1",
  ).first<{ at: string; detail: string }>();
  return ok({ staff: data.staff, lastCleanup: cleanup ?? null, retentionDays: Number(env.RETENTION_DAYS) || 30 });
};
