import type { EventRow } from './events';

/** Event as the staff area sees it (includes private fields). */
export const adminEvent = (e: EventRow & { attending?: number; volunteers_pending?: number; volunteers_approved?: number; lead_name?: string | null }) => ({
  id: e.id,
  slug: e.slug,
  title: e.title,
  summary: e.summary,
  description: e.description,
  startsAt: e.starts_at,
  endsAt: e.ends_at,
  venue: e.venue,
  address: e.address,
  status: e.status,
  rsvpOpen: !!e.rsvp_open,
  volunteersOpen: !!e.volunteers_open,
  attendeeLimit: e.attendee_limit,
  volunteersNeeded: e.volunteers_needed,
  whatsappGroupUrl: e.whatsapp_group_url,
  leadId: e.lead_id,
  leadName: e.lead_name ?? null,
  createdBy: e.created_by,
  attending: e.attending ?? 0,
  volunteersPending: e.volunteers_pending ?? 0,
  volunteersApproved: e.volunteers_approved ?? 0,
});

export const ADMIN_EVENT_SELECT = `
  SELECT e.*, s.name AS lead_name,
    (SELECT COUNT(*) FROM rsvps r WHERE r.event_id = e.id) AS attending,
    (SELECT COUNT(*) FROM volunteers v WHERE v.event_id = e.id AND v.status = 'pending') AS volunteers_pending,
    (SELECT COUNT(*) FROM volunteers v WHERE v.event_id = e.id AND v.status = 'approved') AS volunteers_approved
  FROM events e LEFT JOIN staff s ON s.id = e.lead_id`;
