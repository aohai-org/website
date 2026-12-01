/** Validates the event form sent from the staff area. */
import { text } from './http';

export interface EventInput {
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
}

const toUtc = (v: string) => {
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : new Date(t).toISOString().replace(/\.\d{3}Z$/, 'Z');
};
const optInt = (v: unknown) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : NaN;
};

export function parseEvent(b: Record<string, unknown>): { value?: EventInput; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const title = text(b.title, 140);
  const summary = text(b.summary, 300);
  const venue = text(b.venue, 140);
  // Times arrive with an offset (the form sends Lagos time, +01:00) and are stored in UTC.
  const starts_at = toUtc(text(b.startsAt, 40));
  const endsRaw = text(b.endsAt, 40);
  const ends_at = endsRaw ? toUtc(endsRaw) : null;
  const status = text(b.status, 20);
  const attendee_limit = optInt(b.attendeeLimit);
  const volunteers_needed = optInt(b.volunteersNeeded);
  const whatsapp_group_url = text(b.whatsappGroupUrl, 300);
  const lead_id = b.leadId === null || b.leadId === '' || b.leadId === undefined ? null : Number(b.leadId);

  if (!title) errors.title = 'required';
  if (!summary) errors.summary = 'required';
  if (!venue) errors.venue = 'required';
  if (!starts_at) errors.startsAt = 'invalid';
  if (endsRaw && (!ends_at || (starts_at && ends_at < starts_at))) errors.endsAt = 'invalid';
  if (!['draft', 'published', 'cancelled'].includes(status)) errors.status = 'invalid';
  if (Number.isNaN(attendee_limit)) errors.attendeeLimit = 'invalid';
  if (Number.isNaN(volunteers_needed)) errors.volunteersNeeded = 'invalid';
  if (whatsapp_group_url && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(whatsapp_group_url)) errors.whatsappGroupUrl = 'invalid';
  if (lead_id !== null && !Number.isInteger(lead_id)) errors.leadId = 'invalid';
  if (Object.keys(errors).length) return { errors };

  return {
    errors,
    value: {
      title,
      summary,
      description: text(b.description, 5000),
      starts_at: starts_at!,
      ends_at,
      venue,
      address: text(b.address, 300),
      status: status as EventInput['status'],
      rsvp_open: b.rsvpOpen ? 1 : 0,
      volunteers_open: b.volunteersOpen ? 1 : 0,
      attendee_limit: attendee_limit as number | null,
      volunteers_needed: volunteers_needed as number | null,
      whatsapp_group_url,
      lead_id,
    },
  };
}
