/** Upcoming (and optionally past) events, loaded from the events API. */
import { useEffect, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { apiUrl, dayNum, monthShort, pageUrl, time, longDate, type PublicEvent } from './format';

interface Props {
  locale: string;
  /** Home page teaser: show at most this many, and hide entirely when there are none. */
  limit?: number;
  showPast?: boolean;
}

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; upcoming: PublicEvent[]; past: PublicEvent[] };

export default function EventsList({ locale, limit, showPast }: Props) {
  const d = t(locale).events;
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    fetch(apiUrl('events'))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((b) => setState({ status: 'ready', upcoming: b.upcoming, past: b.past }))
      .catch(() => setState({ status: 'error' }));
  }, []);

  const teaser = limit !== undefined;
  if (state.status === 'loading') return teaser ? null : <p class="events-msg">{d.loading}</p>;
  if (state.status === 'error') return teaser ? null : <p class="notice">{d.loadError}</p>;

  const upcoming = teaser ? state.upcoming.slice(0, limit) : state.upcoming;
  if (teaser && upcoming.length === 0) return null;

  const item = (e: PublicEvent, past = false) => (
    <li class={`event-row${past ? ' is-past' : ''}`}>
      <div class="event-date" aria-hidden="true">
        <span class="event-day">{dayNum(e.startsAt)}</span>
        <span class="event-month">{monthShort(e.startsAt)}</span>
      </div>
      <div class="event-body">
        <h3>
          <a href={pageUrl(locale, `/events/event/?e=${encodeURIComponent(e.slug)}`)}>{e.title}</a>
          {e.cancelled && <span class="event-tag">{d.cancelled}</span>}
        </h3>
        <p class="event-meta">
          {longDate(e.startsAt)}, {time(e.startsAt)}. {e.venue}
        </p>
        {!past && <p class="event-summary">{e.summary}</p>}
      </div>
    </li>
  );

  return (
    <div class="events-list">
      {teaser && <h2>{d.homeHeading}</h2>}
      {!teaser && <h2>{d.upcoming}</h2>}
      {upcoming.length ? (
        <ul>{upcoming.map((e) => item(e))}</ul>
      ) : (
        <div class="events-empty">
          <p>{d.none}</p>
          <a class="btn btn-outline" href={pageUrl(locale, '/get-involved/#volunteer')}>
            {d.noneCta}
          </a>
        </div>
      )}
      {teaser && (
        <p>
          <a href={pageUrl(locale, '/events/')}>{d.homeAll}</a>
        </p>
      )}
      {showPast && state.past.length > 0 && (
        <>
          <h2 class="events-past-h">{d.past}</h2>
          <ul>{state.past.map((e) => item(e, true))}</ul>
        </>
      )}
    </div>
  );
}
