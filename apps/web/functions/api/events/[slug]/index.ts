/** GET /api/events/:slug — one published event. */
import { fail, ok, type Env } from '../../../_lib/http';
import { publicEvent, publishedEventBySlug } from '../../../_lib/events';

export const onRequestGet: PagesFunction<Env, 'slug'> = async ({ env, params }) => {
  const event = await publishedEventBySlug(env, String(params.slug));
  return event ? ok({ event: publicEvent(event) }) : fail(404, 'not_found');
};
