/** POST /api/events/:slug/rsvp — register to attend. */
import { fail, isBot, ok, personFields, readBody, type Env } from '../../../_lib/http';
import { publicEvent, publishedEventBySlug } from '../../../_lib/events';
import { runCleanupIfDue } from '../../../_lib/retention';

export const onRequestPost: PagesFunction<Env, 'slug'> = async ({ env, params, request, waitUntil }) => {
  const body = await readBody(request);
  if (!body) return fail(400, 'invalid_json');
  if (isBot(body)) return ok();

  const row = await publishedEventBySlug(env, String(params.slug));
  if (!row) return fail(404, 'not_found');
  const event = publicEvent(row);
  if (!event.rsvpOpen) return fail(409, event.full ? 'full' : 'closed');

  const { name, phone, email, errors } = personFields(body);
  if (Object.keys(errors).length) return fail(422, 'invalid', errors);

  // Signing up twice with the same phone updates the details instead of
  // counting the person twice.
  await env.DB.prepare(
    `INSERT INTO rsvps (event_id, name, phone, email) VALUES (?, ?, ?, ?)
     ON CONFLICT (event_id, phone) DO UPDATE SET name = excluded.name, email = excluded.email`,
  )
    .bind(row.id, name, phone, email)
    .run();

  waitUntil(runCleanupIfDue(env));
  return ok();
};
