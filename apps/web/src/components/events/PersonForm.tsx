/** Name, phone, email (+ optional note) form shared by RSVP and volunteer sign-up. */
import { useState } from 'preact/hooks';
import { t } from '../../i18n';
import { apiUrl, pageUrl } from './format';

interface Props {
  locale: string;
  endpoint: string;
  submitLabel: string;
  doneText: string;
  withNote?: boolean;
  idPrefix: string;
}

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'consent', string>>;

export default function PersonForm({ locale, endpoint, submitLabel, doneText, withNote, idPrefix }: Props) {
  const p = t(locale).person;
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const id = (k: string) => `${idPrefix}-${k}`;
  const [before, after = ''] = p.consent.split('{link}');

  async function submit(e: Event) {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const next: Errors = {};
    if (!data.name?.trim()) next.name = p.errors.name;
    if (!/^\+?[\d\s().-]{7,20}$/.test(data.phone ?? '')) next.phone = p.errors.phone;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email ?? '')) next.email = p.errors.email;
    if (data.consent !== 'on') next.consent = p.errors.consent;
    setErrors(next);
    setFormError('');
    const first = Object.keys(next)[0];
    if (first) {
      (form.querySelector(`#${id(first)}`) as HTMLElement | null)?.focus();
      return;
    }
    setSending(true);
    try {
      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, consent: true }),
      });
      if (res.ok) return setDone(true);
      const body = await res.json().catch(() => ({}));
      if (body.fields) {
        const mapped: Errors = {};
        for (const k of Object.keys(body.fields)) mapped[k as keyof Errors] = p.errors[k as keyof Errors] ?? p.errors.network;
        setErrors(mapped);
      } else {
        setFormError(body.error === 'full' ? p.errors.full : body.error === 'closed' ? p.errors.closed : p.errors.network);
      }
    } catch {
      setFormError(p.errors.network);
    } finally {
      setSending(false);
    }
  }

  if (done)
    return (
      <p class="notice notice-ok" role="status">
        {doneText}
      </p>
    );

  const field = (k: 'name' | 'phone' | 'email', label: string, type: 'text' | 'tel' | 'email', auto: string, hint?: string) => (
    <div class="field">
      <label for={id(k)}>{label}</label>
      {hint && (
        <p class="hint" id={id(`${k}-hint`)}>
          {hint}
        </p>
      )}
      <input
        id={id(k)}
        name={k}
        type={type as 'text'}
        autocomplete={auto}
        inputMode={k === 'phone' ? ('tel' as const) : undefined}
        aria-invalid={errors[k] ? 'true' : undefined}
        aria-describedby={[hint && id(`${k}-hint`), errors[k] && id(`${k}-err`)].filter(Boolean).join(' ') || undefined}
      />
      {errors[k] && (
        <p class="field-error" id={id(`${k}-err`)}>
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <form class="person-form" onSubmit={submit} noValidate>
      {field('name', p.name, 'text', 'name')}
      {field('phone', p.phone, 'tel', 'tel', p.phoneHint)}
      {field('email', p.email, 'email', 'email')}
      {withNote && (
        <div class="field">
          <label for={id('note')}>{p.note}</label>
          <p class="hint" id={id('note-hint')}>
            {p.noteHint}
          </p>
          <textarea id={id('note')} name="note" maxLength={1000} aria-describedby={id('note-hint')} />
        </div>
      )}
      <div class="hp" aria-hidden="true">
        <label for={id('website')}>Website</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autocomplete="off" />
      </div>
      <div class="field">
        <label class="check">
          <input id={id('consent')} type="checkbox" name="consent" aria-describedby={errors.consent ? id('consent-err') : undefined} />
          <span>
            {before}
            <a href={pageUrl(locale, '/privacy/')}>{p.consentLink}</a>
            {after}
          </span>
        </label>
        {errors.consent && (
          <p class="field-error" id={id('consent-err')}>
            {errors.consent}
          </p>
        )}
      </div>
      {formError && (
        <p class="notice notice-error" role="alert">
          {formError}
        </p>
      )}
      <button class="btn btn-primary" type="submit" disabled={sending}>
        {sending ? p.sending : submitLabel}
      </button>
    </form>
  );
}
