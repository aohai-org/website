/** Admin-only views: general volunteers, staff and recent activity. */
import { useEffect, useState } from 'preact/hooks';
import { api, ApiError, errorText, showDate, waNumber, type Me, type Person, type StaffMember } from './api';

export function GeneralVolunteers() {
  const [list, setList] = useState<Person[] | null>(null);
  const [error, setError] = useState('');
  const load = () =>
    api<{ volunteers: Person[] }>('volunteers')
      .then((r) => setList(r.volunteers))
      .catch((e) => setError(errorText(e)));
  useEffect(() => {
    load();
  }, []);

  async function review(v: Person, status: string) {
    try {
      await api(`volunteers/${v.id}`, { method: 'PATCH', body: { status } });
      load();
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <>
      <h1>Volunteers</h1>
      <p class="adm-sub">People who offered to help in general, not for one event. Volunteers for a specific event appear on that event.</p>
      {error && <p class="notice notice-error">{error}</p>}
      {!list && !error && <p>Loading volunteers…</p>}
      {list && list.length === 0 && <p>No volunteer offers yet.</p>}
      {list && list.length > 0 && (
        <ul class="adm-cards">
          {list.map((v) => (
            <li>
              <div class="adm-card-head">
                <strong>{v.name}</strong>
                <span class={`adm-status v-${v.status}`}>{v.status === 'pending' ? 'To review' : v.status === 'approved' ? 'Approved' : 'Declined'}</span>
              </div>
              <p class="adm-contact">
                <a href={`tel:${v.phone}`}>{v.phone}</a> · <a href={`mailto:${v.email}`}>{v.email}</a> · offered {showDate(v.createdAt)}
              </p>
              {v.note && <p class="adm-note">“{v.note}”</p>}
              <div class="adm-actions">
                {v.status !== 'approved' && (
                  <button class="btn btn-primary" onClick={() => review(v, 'approved')}>
                    Approve
                  </button>
                )}
                <a class="btn btn-outline" href={`https://wa.me/${waNumber(v.phone)}`} target="_blank" rel="noopener">
                  Message on WhatsApp
                </a>
                {v.status !== 'declined' && (
                  <button class="btn btn-outline" onClick={() => review(v, 'declined')}>
                    Decline
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function StaffView({ me }: { me: Me }) {
  const [list, setList] = useState<StaffMember[] | null>(null);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [added, setAdded] = useState('');
  const load = () =>
    api<{ staff: StaffMember[] }>('staff')
      .then((r) => setList(r.staff))
      .catch((e) => setError(errorText(e)));
  useEffect(() => {
    load();
  }, []);

  async function update(s: StaffMember, body: Record<string, unknown>) {
    setError('');
    try {
      await api(`staff/${s.id}`, { method: 'PATCH', body });
    } catch (e) {
      setError(errorText(e));
    }
    load();
  }

  async function add(e: Event) {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const body = Object.fromEntries(new FormData(form));
    setError('');
    setAdded('');
    try {
      await api('staff', { method: 'POST', body });
      form.reset();
      setFields({});
      setAdded(`${body.name} can now sign in with ${body.email}.`);
      load();
    } catch (err) {
      setFields(err instanceof ApiError ? err.fields : {});
      setError(errorText(err));
    }
  }

  return (
    <>
      <h1>Staff</h1>
      <p class="adm-sub">
        Admins manage everything. Event leads manage the events they lead: details, sign-ups and volunteer approvals. Staff sign in with a
        one-time code sent to their email.
      </p>
      {error && (
        <p class="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {list && (
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Access</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr class={s.active ? '' : 'is-off'}>
                  <td>
                    {s.name}
                    {s.id === me.staff.id && ' (you)'}
                  </td>
                  <td>{s.email}</td>
                  <td>
                    <select aria-label={`Role for ${s.name}`} value={s.role} onChange={(e) => update(s, { role: (e.target as HTMLSelectElement).value })}>
                      <option value="admin">Admin</option>
                      <option value="lead">Event lead</option>
                    </select>
                  </td>
                  <td>
                    <button class="adm-link" onClick={() => update(s, { active: !s.active })}>
                      {s.active ? 'Remove access' : 'Restore access'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <form class="adm-form adm-add" onSubmit={add} noValidate>
        <h2>Add a staff member</h2>
        <div class="adm-row">
          <div class="field">
            <label for="st-name">Name</label>
            <input id="st-name" name="name" type="text" />
            {fields.name && <p class="field-error">Enter a name.</p>}
          </div>
          <div class="field">
            <label for="st-email">Email</label>
            <input id="st-email" name="email" type="email" />
            {fields.email && <p class="field-error">{fields.email === 'exists' ? 'Already on the staff list.' : 'Enter an email address.'}</p>}
          </div>
          <div class="field">
            <label for="st-role">Role</label>
            <select id="st-role" name="role">
              <option value="lead">Event lead</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        {added && (
          <p class="notice notice-ok" role="status">
            {added}
          </p>
        )}
        <button class="btn btn-primary" type="submit">
          Add staff member
        </button>
      </form>
    </>
  );
}

const ACTIONS: Record<string, string> = {
  'event.create': 'Added an event',
  'event.update': 'Changed an event',
  'volunteer.approved': 'Approved a volunteer',
  'volunteer.declined': 'Declined a volunteer',
  'volunteer.pending': 'Reset a volunteer to review',
  'staff.add': 'Added staff',
  'staff.update': 'Changed staff',
  'staff.bootstrap': 'Created the first admin',
  cleanup: 'Deleted old sign-ups',
};

export function ActivityView({ me }: { me: Me }) {
  const [entries, setEntries] = useState<{ actor: string; action: string; detail: string; at: string }[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api<{ entries: typeof entries }>('audit')
      .then((r) => setEntries(r.entries))
      .catch((e) => setError(errorText(e)));
  }, []);
  return (
    <>
      <h1>Activity</h1>
      <p class="adm-sub">
        The last 100 changes in the staff area, newest first. Sign-ups are deleted automatically {me.retentionDays} days after each event.
      </p>
      {error && <p class="notice notice-error">{error}</p>}
      {entries && (
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Who</th>
                <th>What</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr>
                  <td class="nowrap">{showDate(e.at)}</td>
                  <td>{e.actor === 'system' ? 'Automatic' : e.actor}</td>
                  <td>{ACTIONS[e.action] ?? e.action}</td>
                  <td>{e.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
