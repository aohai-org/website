/** POST /api/events/:slug/volunteer — offer to volunteer at one event. */
import { fail, isBot, ok, personFields, readBody, text, type Env } from '../../../_lib/http';
import { publicEvent, publishedEventBySlug } from '../../../_lib/events';
import { saveVolunteer } from '../../volunteer';

export const onRequestPost: PagesFunction<Env, 'slug'> = async ({ env, params, request }) => {
  const body = await readBody(request);
  if (!body) return fail(400, 'invalid_json');
  if (isBot(body)) return ok();

  const row = await publishedEventBySlug(env, String(params.slug));
  if (!row) return fail(404, 'not_found');
  if (!publicEvent(row).volunteersOpen) return fail(409, 'closed');

  const person = personFields(body);
  if (Object.keys(person.errors).length) return fail(422, 'invalid', person.errors);
  await saveVolunteer(env, row.id, { ...person, note: text(body.note, 1000) });
  return ok();
};
