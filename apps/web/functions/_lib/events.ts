/** Event fields that are safe to show the public. */
import type { Env } from './http';

export interface EventRow {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  starts_at: string;
  ends_at: string | null;
  venue: string;
  address: string;
  status: 'draft' | 'published' | 'cancelled';
  rsvp_open: number;
  volunteers_open: number;
  attendee_limit: number | null;
  volunteers_needed: number | null;
  whatsapp_group_url: string;
  lead_id: number | null;
  created_by: number | null;
}

export function publicEvent(e: EventRow & { attending: number }) {
  const full = e.attendee_limit != null && e.attending >= e.attendee_limit;
  return {
    slug: e.slug,
    title: e.title,
    summary: e.summary,
    description: e.description,
    startsAt: e.starts_at,
    endsAt: e.ends_at,
    venue: e.venue,
    address: e.address,
    cancelled: e.status === 'cancelled',
    attending: e.attending,
    attendeeLimit: e.attendee_limit,
    rsvpOpen: e.status === 'published' && !!e.rsvp_open && !full,
    full,
    volunteersOpen: e.status === 'published' && !!e.volunteers_open,
    volunteersNeeded: e.volunteers_needed,
  };
}

const SELECT_WITH_COUNT = `SELECT e.*, (SELECT COUNT(*) FROM rsvps r WHERE r.event_id = e.id) AS attending FROM events e`;

export async function publishedEventBySlug(env: Env, slug: string) {
  return env.DB.prepare(`${SELECT_WITH_COUNT} WHERE e.slug = ? AND e.status IN ('published', 'cancelled')`)
    .bind(slug)
    .first<EventRow & { attending: number }>();
}

export async function listPublicEvents(env: Env) {
  const { results } = await env.DB.prepare(
    `${SELECT_WITH_COUNT} WHERE e.status IN ('published', 'cancelled') ORDER BY e.starts_at ASC`,
  ).all<EventRow & { attending: number }>();
  return results;
}

/** "Community outreach, Kubwa!" -> "community-outreach-kubwa" */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'event';
