/** One event with its RSVP and volunteer forms. Reads ?e=<slug> from the URL. */
import { useEffect, useState } from 'preact/hooks';
import { t } from '../../i18n';
import PersonForm from './PersonForm';
import { apiUrl, pageUrl, whenText, type PublicEvent } from './format';

type State = { status: 'loading' } | { status: 'missing' } | { status: 'error' } | { status: 'ready'; event: PublicEvent };

export default function EventDetail({ locale }: { locale: string }) {
  const d = t(locale).events;
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const slug = new URLSearchParams(location.search).get('e');
    if (!slug) return setState({ status: 'missing' });
    fetch(apiUrl(`events/${encodeURIComponent(slug)}`))
      .then(async (r) => {
        if (r.status === 404) return setState({ status: 'missing' });
        if (!r.ok) throw new Error();
        const { event } = await r.json();
        document.title = `${event.title} | ${document.title.split(' | ').pop()}`;
        setState({ status: 'ready', event });
      })
      .catch(() => setState({ status: 'error' }));
  }, []);

  const back = (
    <p>
      <a href={pageUrl(locale, '/events/')}>{d.back}</a>
    </p>
  );
  if (state.status === 'loading') return <p class="events-msg">{d.loading}</p>;
  if (state.status === 'error') return <>{back}<p class="notice">{d.loadError}</p></>;
  if (state.status === 'missing') return <>{back}<p class="notice">{d.notFound}</p></>;

  const e = state.event;
  const past = Date.parse(e.endsAt ?? e.startsAt) < Date.now();
  const left = e.attendeeLimit != null ? Math.max(0, e.attendeeLimit - e.attending) : null;

  return (
    <article class="event-detail">
      {back}
      <h1>
        {e.title}
        {e.cancelled && <span class="event-tag">{d.cancelled}</span>}
      </h1>
      <p class="lede">{e.summary}</p>
      <dl class="event-facts">
        <dt>{d.when}</dt>
        <dd>{whenText(e.startsAt, e.endsAt)}</dd>
        <dt>{d.where}</dt>
        <dd>
          {e.venue}
          {e.address && (
            <>
              <br />
              {e.address}
            </>
          )}
        </dd>
      </dl>
      {e.description && <div class="event-desc">{e.description.split(/\n{2,}/).map((para) => <p>{para}</p>)}</div>}
      {e.attending > 0 && !e.cancelled && (
        <p class="event-count">
          {d.attending(e.attending)}
          {left !== null && left > 0 && !past && <> · {d.spotsLeft(left)}</>}
        </p>
      )}

      {past || e.cancelled ? (
        <p class="notice">{e.cancelled ? d.cancelled : d.pastNote}</p>
      ) : (
        <div class="event-forms">
          <section aria-labelledby="rsvp-h">
            <h2 id="rsvp-h">{d.rsvpHeading}</h2>
            {e.rsvpOpen ? (
              <>
                <p>{d.rsvpIntro}</p>
                <PersonForm locale={locale} endpoint={`events/${e.slug}/rsvp`} submitLabel={d.rsvpSubmit} doneText={d.rsvpDone} idPrefix="rsvp" />
              </>
            ) : (
              <p class="notice">{e.full ? d.full : d.rsvpClosed}</p>
            )}
          </section>
          <section aria-labelledby="vol-h">
            <h2 id="vol-h">{d.volunteerHeading}</h2>
            {e.volunteersNeeded ? <p class="event-need">{d.volunteersNeeded(e.volunteersNeeded)}</p> : null}
            {e.volunteersOpen ? (
              <>
                <p>{d.volunteerIntro}</p>
                <PersonForm
                  locale={locale}
                  endpoint={`events/${e.slug}/volunteer`}
                  submitLabel={d.volunteerSubmit}
                  doneText={d.volunteerDone}
                  withNote
                  idPrefix="vol"
                />
              </>
            ) : (
              <p class="notice">{d.volunteerClosed}</p>
            )}
          </section>
        </div>
      )}
    </article>
  );
}
