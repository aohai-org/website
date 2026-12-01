/** Staff-area API client and shared types. */

export type Role = 'admin' | 'lead';
export interface Me {
  staff: { id: number; email: string; name: string; role: Role };
  lastCleanup: { at: string; detail: string } | null;
  retentionDays: number;
}
export interface StaffMember {
  id: number;
  email: string;
  name: string;
  role: Role;
  active: number;
}
export interface AdminEvent {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  startsAt: string;
  endsAt: string | null;
  venue: string;
  address: string;
  status: 'draft' | 'published' | 'cancelled';
  rsvpOpen: boolean;
  volunteersOpen: boolean;
  attendeeLimit: number | null;
  volunteersNeeded: number | null;
  whatsappGroupUrl: string;
  leadId: number | null;
  leadName: string | null;
  attending: number;
  volunteersPending: number;
  volunteersApproved: number;
}
export interface Person {
  id: number;
  name: string;
  phone: string;
  email: string;
  note?: string;
  status?: 'pending' | 'approved' | 'declined';
  createdAt: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public fields: Record<string, string> = {},
  ) {
    super(code);
  }
}

const base = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/api/admin/`;

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(base + path, {
      method: init.method ?? 'GET',
      headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
      body: init.body ? JSON.stringify(init.body) : undefined,
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError(0, 'network');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? 'unknown', data.fields);
  return data as T;
}

/** Plain-language messages for API error codes. */
export function errorText(e: unknown): string {
  if (!(e instanceof ApiError)) return 'Something went wrong. Refresh the page and try again.';
  const map: Record<string, string> = {
    network: 'The server could not be reached. Check your connection and try again.',
    not_your_event: 'This event belongs to another lead. Ask an admin if you need access.',
    admins_only: 'Only admins can do this.',
    last_admin: 'There must always be at least one active admin. Make someone else an admin first.',
    exists: 'Someone with this email is already on the staff list.',
    not_found: 'This item no longer exists. It may have been deleted.',
    invalid: 'Some details need fixing. See the highlighted fields.',
  };
  return map[e.code] ?? `The request failed (${e.status}). Refresh the page and try again.`;
}

/* Dates: stored in UTC, edited and shown in Nigerian time (UTC+1, no daylight saving). */
const TZ = 'Africa/Lagos';
export const showDate = (iso: string) =>
  new Intl.DateTimeFormat('en-NG', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
export const toLocalInput = (iso: string | null) => (iso ? new Date(Date.parse(iso) + 3600_000).toISOString().slice(0, 16) : '');
export const fromLocalInput = (v: string) => (v ? `${v}:00+01:00` : '');

/** Phone in international form for wa.me links: digits only. */
export const waNumber = (phone: string) => phone.replace(/\D/g, '');

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
