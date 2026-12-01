/** Event list, event editor and the people signed up for an event. */
import { useEffect, useState } from 'preact/hooks';
import {
  api,
  ApiError,
  downloadCsv,
  errorText,
  fromLocalInput,
  showDate,
  toLocalInput,
  waNumber,
  type AdminEvent,
  type Me,
  type Person,
  type StaffMember,
} from './api';

const STATUS: Record<AdminEvent['status'], string> = { draft: 'Draft', published: 'Published', cancelled: 'Cancelled' };
const publicUrl = (slug: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/events/event/?e=${encodeURIComponent(slug)}`;

export function EventsList({ me }: { me: Me }) {
  const [events, setEvents] = useState<AdminEvent[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api<{ events: AdminEvent[] }>('events')
      .then((r) => setEvents(r.events))
      .catch((e) => setError(errorText(e)));
  }, []);

  const now = Date.now();
  const upcoming = events?.filter((e) => Date.parse(e.endsAt ?? e.startsAt) >= now).reverse() ?? [];
  const past = events?.filter((e) => Date.parse(e.endsAt ?? e.startsAt) < now) ?? [];

  const table = (list: AdminEvent[]) => (
    <div class="adm-table-wrap">
      <table class="adm-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Event</th>
            <th>Status</th>
            <th class="num">Attending</th>
            <th class="num">Volunteers to review</th>
          </tr>
        </thead>
        <tbody>
          {list.map((e) => (
            <tr>
              <td class="nowrap">{showDate(e.startsAt)}</td>
              <td>
                <a href={`#events/${e.id}`}>{e.title}</a>
                {e.leadName && <div class="adm-sub">Lead: {e.leadName}</div>}
              </td>
              <td>
                <span class={`adm-status s-${e.status}`}>{STATUS[e.status]}</span>
              </td>
              <td class="num">
                {e.attending}
                {e.attendeeLimit != null && ` of ${e.attendeeLimit}`}
              </td>
              <td class="num">{e.volunteersPending > 0 ? <strong>{e.volunteersPending}</strong> : '0'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <div class="adm-head">
        <h1>Events</h1>
        <a class="btn btn-primary" href="#events/new">
          Add an event
        </a>
      </div>
      {me.staff.role === 'lead' && <p class="adm-sub">You see the events you lead or created.</p>}
      {error && <p class="notice notice-error">{error}</p>}
      {!events && !error && <p>Loading events…</p>}
      {events && events.length === 0 && <p>No events yet. Add the first one.</p>}
      {upcoming.length > 0 && (
        <>
          <h2>Coming up</h2>
          {table(upcoming)}
        </>
      )}
      {past.length > 0 && (
        <>
          <h2>Past</h2>
          {table(past)}
        </>
      )}
    </>
  );
}

const empty: Partial<AdminEvent> = { status: 'draft', rsvpOpen: true, volunteersOpen: true };

export function EventEditor({ me, id }: { me: Me; id?: number }) {
  const [event, setEvent] = useState<Partial<AdminEvent> | null>(id ? null : empty);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<'details' | 'people'>('details');
  const isAdmin = me.staff.role === 'admin';

  useEffect(() => {
    if (id)
      api<{ event: AdminEvent }>(`events/${id}`)
        .then((r) => setEvent(r.event))
        .catch((e) => setMessage({ kind: 'error', text: errorText(e) }));
    if (isAdmin) api<{ staff: StaffMember[] }>('staff').then((r) => setStaff(r.staff.filter((s) => s.active)));
  }, [id]);

  async function save(e: Event) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget as HTMLFormElement)) as Record<string, string>;
    const date = f.date;
    const body = {
      title: f.title,
      summary: f.summary,
      description: f.description,
      startsAt: date && f.startTime ? fromLocalInput(`${date}T${f.startTime}`) : '',
      endsAt: date && f.endTime ? fromLocalInput(`${date}T${f.endTime}`) : '',
      venue: f.venue,
      address: f.address,
      status: f.status,
      rsvpOpen: f.rsvpOpen === 'on',
      volunteersOpen: f.volunteersOpen === 'on',
      attendeeLimit: f.attendeeLimit,
      volunteersNeeded: f.volunteersNeeded,
      whatsappGroupUrl: f.whatsappGroupUrl,
      leadId: isAdmin ? f.leadId || null : undefined,
    };
    setSaving(true);
    setMessage(null);
    try {
      if (id) {
        await api(`events/${id}`, { method: 'PUT', body });
        const r = await api<{ event: AdminEvent }>(`events/${id}`);
        setEvent(r.event);
        setFields({});
        setMessage({ kind: 'ok', text: 'Saved.' });
      } else {
        const r = await api<{ id: number }>('events', { method: 'POST', body });
        location.hash = `events/${r.id}`;
      }
    } catch (err) {
      setFields(err instanceof ApiError ? err.fields : {});
      setMessage({ kind: 'error', text: errorText(err) });
    } finally {
      setSaving(false);
    }
  }

  if (!event) return message ? <p class="notice notice-error">{message.text}</p> : <p>Loading the event…</p>;

  const startLocal = toLocalInput(event.startsAt ?? null);
  const endLocal = toLocalInput(event.endsAt ?? null);
  const err = (k: string, text: string) => fields[k] && <p class="field-error">{text}</p>;

  return (
    <>
      <p>
        <a href="#events">All events</a>
      </p>
      <div class="adm-head">
        <h1>{id ? event.title : 'Add an event'}</h1>
        {id && event.status !== 'draft' && event.slug && (
          <a href={publicUrl(event.slug)} target="_blank" rel="noopener">
            View on the website
          </a>
        )}
      </div>

      {id && (
        <div class="adm-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'details'} onClick={() => setTab('details')}>
            Details
          </button>
          <button role="tab" aria-selected={tab === 'people'} onClick={() => setTab('people')}>
            People ({event.attending ?? 0} attending, {event.volunteersPending ?? 0} volunteers to review)
          </button>
        </div>
      )}

      {tab === 'people' && id ? (
        <EventPeople event={event as AdminEvent} />
      ) : (
        <form class="adm-form" onSubmit={save} noValidate key={`${event.id ?? "new"}-${event.title}-${staff.length}`}>
          <fieldset>
            <legend>About the event</legend>
            <div class="field">
              <label for="ev-title">Title</label>
              <input id="ev-title" name="title" type="text" defaultValue={event.title ?? ''} maxLength={140} required />
              {err('title', 'Enter a title.')}
            </div>
            <div class="field">
              <label for="ev-summary">Short summary</label>
              <p class="hint">One or two sentences, shown in the events list.</p>
              <input id="ev-summary" name="summary" type="text" defaultValue={event.summary ?? ''} maxLength={300} />
              {err('summary', 'Enter a short summary.')}
            </div>
            <div class="field">
              <label for="ev-desc">Full description</label>
              <p class="hint">Optional. Leave a blank line between paragraphs.</p>
              <textarea id="ev-desc" name="description" defaultValue={event.description ?? ''} maxLength={5000} />
            </div>
          </fieldset>

          <fieldset>
            <legend>When and where (Nigerian time)</legend>
            <div class="adm-row">
              <div class="field">
                <label for="ev-date">Date</label>
                <input id="ev-date" name="date" type="date" defaultValue={startLocal.slice(0, 10)} />
                {err('startsAt', 'Enter a date and start time.')}
              </div>
              <div class="field">
                <label for="ev-start">Starts</label>
                <input id="ev-start" name="startTime" type="time" defaultValue={startLocal.slice(11)} />
              </div>
              <div class="field">
                <label for="ev-end">Ends</label>
                <input id="ev-end" name="endTime" type="time" defaultValue={endLocal.slice(11)} />
                {err('endsAt', 'The end time must be after the start time.')}
              </div>
            </div>
            <div class="field">
              <label for="ev-venue">Venue</label>
              <input id="ev-venue" name="venue" type="text" defaultValue={event.venue ?? ''} maxLength={140} />
              {err('venue', 'Enter the venue.')}
            </div>
            <div class="field">
              <label for="ev-address">Address</label>
              <p class="hint">Optional, if the venue name isn’t enough to find it.</p>
              <input id="ev-address" name="address" type="text" defaultValue={event.address ?? ''} maxLength={300} />
            </div>
          </fieldset>

          <fieldset>
            <legend>Sign-ups</legend>
            <label class="check">
              <input type="checkbox" name="rsvpOpen" defaultChecked={event.rsvpOpen} />
              <span>People can register to attend</span>
            </label>
            <div class="field adm-narrow">
              <label for="ev-limit">Maximum number of attendees</label>
              <p class="hint">Leave empty for no limit.</p>
              <input id="ev-limit" name="attendeeLimit" type="number" min={0} defaultValue={event.attendeeLimit ?? ''} />
              {err('attendeeLimit', 'Enter a whole number, or leave it empty.')}
            </div>
            <label class="check">
              <input type="checkbox" name="volunteersOpen" defaultChecked={event.volunteersOpen} />
              <span>People can offer to volunteer</span>
            </label>
            <div class="field adm-narrow">
              <label for="ev-needed">Volunteers needed</label>
              <p class="hint">Optional. Shown on the event page.</p>
              <input id="ev-needed" name="volunteersNeeded" type="number" min={0} defaultValue={event.volunteersNeeded ?? ''} />
              {err('volunteersNeeded', 'Enter a whole number, or leave it empty.')}
            </div>
            <div class="field">
              <label for="ev-wa">Volunteers’ WhatsApp group link</label>
              <p class="hint">
                Never shown on the website. After you approve a volunteer, you can send them this link in one tap. Starts with
                https://chat.whatsapp.com/
              </p>
              <input id="ev-wa" name="whatsappGroupUrl" type="url" defaultValue={event.whatsappGroupUrl ?? ''} />
              {err('whatsappGroupUrl', 'Paste the full invite link from WhatsApp, starting with https://chat.whatsapp.com/')}
            </div>
          </fieldset>

          <fieldset>
            <legend>Publishing</legend>
            {isAdmin && (
              <div class="field adm-narrow">
                <label for="ev-lead">Event lead</label>
                <p class="hint">The lead sees this event’s sign-ups and approves its volunteers.</p>
                <select id="ev-lead" name="leadId">
                  <option value="" selected={!event.leadId}>
                    No lead yet
                  </option>
                  {staff.map((s) => (
                    <option value={s.id} selected={s.id === event.leadId}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div class="field adm-narrow">
              <label for="ev-status">Status</label>
              <select id="ev-status" name="status">
                <option value="draft" selected={event.status === 'draft'}>
                  Draft: only staff can see it
                </option>
                <option value="published" selected={event.status === 'published'}>
                  Published: on the website
                </option>
                <option value="cancelled" selected={event.status === 'cancelled'}>
                  Cancelled: shown as cancelled
                </option>
              </select>
            </div>
          </fieldset>

          {message && (
            <p class={`notice notice-${message.kind}`} role={message.kind === 'error' ? 'alert' : 'status'}>
              {message.text}
            </p>
          )}
          <button class="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : id ? 'Save changes' : 'Add event'}
          </button>
        </form>
      )}
    </>
  );
}

function EventPeople({ event }: { event: AdminEvent }) {
  const [data, setData] = useState<{ rsvps: Person[]; volunteers: Person[] } | null>(null);
  const [error, setError] = useState('');
  const load = () =>
    api<{ rsvps: Person[]; volunteers: Person[] }>(`events/${event.id}/people`)
      .then(setData)
      .catch((e) => setError(errorText(e)));
  useEffect(() => {
    load();
  }, []);

  async function review(v: Person, status: 'approved' | 'declined' | 'pending') {
    setError('');
    try {
      await api(`volunteers/${v.id}`, { method: 'PATCH', body: { status } });
      await load();
    } catch (e) {
      setError(errorText(e));
    }
  }

  if (!data) return error ? <p class="notice notice-error">{error}</p> : <p>Loading sign-ups…</p>;

  const invite = (v: Person) =>
    `https://wa.me/${waNumber(v.phone)}?text=${encodeURIComponent(
      `Hello ${v.name}, thank you for volunteering for "${event.title}" on ${showDate(event.startsAt)}. Please join the volunteers' WhatsApp group here: ${event.whatsappGroupUrl}`,
    )}`;

  return (
    <div class="adm-people">
      {error && <p class="notice notice-error">{error}</p>}
      <section>
        <div class="adm-head">
          <h2>Volunteers</h2>
        </div>
        {data.volunteers.length === 0 ? (
          <p>No one has offered to volunteer yet.</p>
        ) : (
          <>
            {!event.whatsappGroupUrl && (
              <p class="notice">Add the volunteers’ WhatsApp group link under Details to send it to approved volunteers in one tap.</p>
            )}
            <ul class="adm-cards">
              {data.volunteers.map((v) => (
                <li>
                  <div class="adm-card-head">
                    <strong>{v.name}</strong>
                    <span class={`adm-status v-${v.status}`}>{v.status === 'pending' ? 'To review' : v.status === 'approved' ? 'Approved' : 'Declined'}</span>
                  </div>
                  <p class="adm-contact">
                    <a href={`tel:${v.phone}`}>{v.phone}</a> · <a href={`mailto:${v.email}`}>{v.email}</a>
                  </p>
                  {v.note && <p class="adm-note">“{v.note}”</p>}
                  <div class="adm-actions">
                    {v.status !== 'approved' && (
                      <button class="btn btn-primary" onClick={() => review(v, 'approved')}>
                        Approve
                      </button>
                    )}
                    {v.status === 'approved' && event.whatsappGroupUrl && (
                      <a class="btn btn-primary" href={invite(v)} target="_blank" rel="noopener">
                        Send group link on WhatsApp
                      </a>
                    )}
                    {v.status !== 'declined' && (
                      <button class="btn btn-outline" onClick={() => review(v, 'declined')}>
                        Decline
                      </button>
                    )}
                    {v.status !== 'pending' && (
                      <button class="adm-link" onClick={() => review(v, 'pending')}>
                        Undo
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section>
        <div class="adm-head">
          <h2>Attending ({data.rsvps.length})</h2>
          {data.rsvps.length > 0 && (
            <button
              class="btn btn-outline"
              onClick={() =>
                downloadCsv(`${event.slug}-attendees.csv`, [
                  ['Name', 'Phone', 'Email', 'Registered'],
                  ...data.rsvps.map((r) => [r.name, r.phone, r.email, showDate(r.createdAt)]),
                ])
              }
            >
              Download list (CSV)
            </button>
          )}
        </div>
        {data.rsvps.length === 0 ? (
          <p>No one has registered yet.</p>
        ) : (
          <div class="adm-table-wrap">
            <table class="adm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {data.rsvps.map((r) => (
                  <tr>
                    <td>{r.name}</td>
                    <td class="nowrap">
                      <a href={`tel:${r.phone}`}>{r.phone}</a>
                    </td>
                    <td>
                      <a href={`mailto:${r.email}`}>{r.email}</a>
                    </td>
                    <td class="nowrap">{showDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
