/** GET /api/events — published events, upcoming first, then past. */
import { ok, type Env } from '../../_lib/http';
import { listPublicEvents, publicEvent } from '../../_lib/events';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const now = Date.now();
  const events = (await listPublicEvents(env)).map(publicEvent);
  const isPast = (e: (typeof events)[number]) => Date.parse(e.endsAt ?? e.startsAt) < now;
  return ok({
    upcoming: events.filter((e) => !isPast(e)),
    past: events.filter(isPast).reverse().slice(0, 12),
  });
};
