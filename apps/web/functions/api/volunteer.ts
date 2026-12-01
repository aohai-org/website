/** POST /api/volunteer — a general offer to volunteer, not tied to one event. */
import { fail, isBot, ok, personFields, readBody, text, type Env } from '../_lib/http';

interface Person {
  name: string;
  phone: string;
  email: string;
  note: string;
}

/** A repeat offer from the same phone updates the details and keeps its review status. */
export async function saveVolunteer(env: Env, eventId: number | null, p: Person) {
  const existing = await env.DB.prepare('SELECT id FROM volunteers WHERE COALESCE(event_id, 0) = ? AND phone = ?')
    .bind(eventId ?? 0, p.phone)
    .first<{ id: number }>();
  if (existing) {
    await env.DB.prepare('UPDATE volunteers SET name = ?, email = ?, note = ? WHERE id = ?')
      .bind(p.name, p.email, p.note, existing.id)
      .run();
  } else {
    await env.DB.prepare('INSERT INTO volunteers (event_id, name, phone, email, note) VALUES (?, ?, ?, ?, ?)')
      .bind(eventId, p.name, p.phone, p.email, p.note)
      .run();
  }
}

export const onRequestPost: PagesFunction<Env> = async ({ env, request }) => {
  const body = await readBody(request);
  if (!body) return fail(400, 'invalid_json');
  if (isBot(body)) return ok();
  const person = personFields(body);
  if (Object.keys(person.errors).length) return fail(422, 'invalid', person.errors);
  await saveVolunteer(env, null, { ...person, note: text(body.note, 1000) });
  return ok();
};
