/**
 * Staff area. Sign-in is done by Cloudflare Access before this page loads;
 * the API decides what each staff member can see and do.
 * Routes (in the URL hash): #events, #events/new, #events/<id>, #volunteers, #staff, #activity
 */
import { useEffect, useState } from 'preact/hooks';
import { api, ApiError, errorText, showDate, type Me } from './api';
import { EventEditor, EventsList } from './EventsView';
import { ActivityView, GeneralVolunteers, StaffView } from './PeopleViews';

const useHash = () => {
  const [hash, setHash] = useState(() => location.hash.slice(1) || 'events');
  useEffect(() => {
    const on = () => setHash(location.hash.slice(1) || 'events');
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return hash;
};

export default function AdminApp() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<ApiError | Error | null>(null);
  const route = useHash();

  useEffect(() => {
    api<Me>('me').then(setMe).catch(setError);
  }, []);

  if (error) {
    const code = error instanceof ApiError ? error.code : '';
    return (
      <div class="adm-gate">
        <h1>Staff area</h1>
        {code === 'not_staff' ? (
          <p>You are signed in, but your email is not on the AOHAI staff list. Ask an admin to add you, then refresh this page.</p>
        ) : code === 'not_signed_in' ? (
          <p>You are not signed in. Refresh the page to sign in with your email.</p>
        ) : (
          <p>{errorText(error)}</p>
        )}
        <p>
          <a href="/cdn-cgi/access/logout">Sign out</a>
        </p>
      </div>
    );
  }
  if (!me) return <p class="adm-loading">Loading the staff area…</p>;

  const isAdmin = me.staff.role === 'admin';
  const [section, id] = route.split('/');
  const tabs = [
    { key: 'events', label: 'Events' },
    ...(isAdmin
      ? [
          { key: 'volunteers', label: 'Volunteers' },
          { key: 'staff', label: 'Staff' },
          { key: 'activity', label: 'Activity' },
        ]
      : []),
  ];

  let view;
  if (section === 'events' && id === 'new') view = <EventEditor me={me} />;
  else if (section === 'events' && id) view = <EventEditor me={me} id={Number(id)} />;
  else if (section === 'volunteers' && isAdmin) view = <GeneralVolunteers />;
  else if (section === 'staff' && isAdmin) view = <StaffView me={me} />;
  else if (section === 'activity' && isAdmin) view = <ActivityView me={me} />;
  else view = <EventsList me={me} />;

  return (
    <div class="adm">
      <header class="adm-bar">
        <div class="adm-wrap adm-bar-inner">
          <a class="adm-brand" href="#events">
            AOHAI <span>staff area</span>
          </a>
          <nav aria-label="Staff area">
            {tabs.map((t) => (
              <a href={`#${t.key}`} aria-current={section === t.key ? 'page' : undefined}>
                {t.label}
              </a>
            ))}
          </nav>
          <div class="adm-user">
            <span>
              {me.staff.name} ({me.staff.role === 'admin' ? 'Admin' : 'Event lead'})
            </span>
            <a href="/cdn-cgi/access/logout">Sign out</a>
          </div>
        </div>
      </header>
      <main class="adm-wrap adm-main" key={route}>
        {view}
      </main>
      {isAdmin && me.lastCleanup && (
        <footer class="adm-wrap adm-foot">
          Personal data clean-up last ran {showDate(me.lastCleanup.at)}. Sign-ups are deleted {me.retentionDays} days after each event.
        </footer>
      )}
    </div>
  );
}
