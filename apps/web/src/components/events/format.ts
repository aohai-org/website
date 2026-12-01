/** Date helpers. Events are stored in UTC and shown in Nigerian time. */
const TZ = 'Africa/Lagos';

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-NG', { timeZone: TZ, ...opts });

export const dayNum = (iso: string) => fmt({ day: 'numeric' }).format(new Date(iso));
export const monthShort = (iso: string) => fmt({ month: 'short' }).format(new Date(iso));
export const longDate = (iso: string) => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
export const time = (iso: string) => fmt({ hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/** "Saturday 12 December 2026, 10:00 am to 1:00 pm" */
export function whenText(start: string, end: string | null) {
  const s = `${longDate(start)}, ${time(start)}`;
  if (!end) return s;
  return longDate(end) === longDate(start) ? `${s} to ${time(end)}` : `${s} to ${longDate(end)}, ${time(end)}`;
}

export const apiUrl = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/api/${path}`;
export const pageUrl = (locale: string, path: string, defaultLocale = 'en') =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}${locale === defaultLocale ? '' : `/${locale}`}${path}`;

export interface PublicEvent {
  slug: string;
  title: string;
  summary: string;
  description: string;
  startsAt: string;
  endsAt: string | null;
  venue: string;
  address: string;
  cancelled: boolean;
  attending: number;
  attendeeLimit: number | null;
  rsvpOpen: boolean;
  full: boolean;
  volunteersOpen: boolean;
  volunteersNeeded: number | null;
}
