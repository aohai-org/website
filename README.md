# AOHAI website

Website of the Anti-Organized-Harassment Advocacy Initiative.

## Layout

```
apps/web/            Astro site (static) + Cloudflare Pages Functions
  src/site.config.ts   name, colours, contact details, socials, bank, Paystack key
  src/i18n/en.ts       all English copy (translate by copying this file)
  src/content/news/    news posts in Markdown, one folder per language
  functions/api/       server endpoints: contact form, events, sign-ups, staff API
  migrations/          database tables (Cloudflare D1)
  src/pages/admin/     staff area (events, volunteers, staff, activity)
packages/mailer/     email sending, one adapter per provider
scripts/             maintenance scripts
docs/                deployment and launch notes
```

## Working on it

```sh
pnpm install
pnpm dev              # http://localhost:4321
pnpm build            # static build in apps/web/dist
pnpm check:config     # lists placeholder values still in site.config.ts
```

Requires Node 22 and pnpm 10.

## Common changes

| To change | Edit |
| --- | --- |
| Phone, email, WhatsApp, address, socials | `apps/web/src/site.config.ts` |
| Colours | `theme.colors` in `site.config.ts` |
| Bank account, Paystack key, donation amounts | `donate` in `site.config.ts` |
| Any wording on the site | `apps/web/src/i18n/en.ts` |
| Logo | replace files in `apps/web/public/brand/` |
| Add a news post | new `.md` file in `apps/web/src/content/news/en/` (see `_example.md`) |
| Add or change an event | the staff area at `/admin/`, no code needed |

## Adding a language

1. Copy `apps/web/src/i18n/en.ts` to e.g. `ha.ts` and translate the values.
2. Register it in `apps/web/src/i18n/index.ts`.
3. Add `{ code: 'ha', label: 'Hausa' }` to `i18n.locales` in `site.config.ts`.

Pages for the new language are built under `/ha/`.

## Placeholder notes

While `showPlaceholderNotes` is `true`, every block still waiting for real
content shows a dashed note. Turn it off before launch.

## Review mode

Builds with `PUBLIC_REVIEW_MODE=true` show a **Suggest a change** button on
every page. Reviewers write a comment and either create a GitHub issue
(filled in for them, labelled `review-feedback`; they need a GitHub account) or
send it by email, together with the page, section and build they were reading. A banner at the top of
every page marks the site as a draft and shows which version it is, e.g.
"Version 0.1.0, build 14 (8eae27e), 1 Dec 2026, 14:05". The build number and
commit come from GitHub Actions automatically; raise `version` in
`apps/web/package.json` for bigger milestones. Leave the variable unset for the
public site and neither the banner nor the button appears.

See [docs/DEPLOY.md](docs/DEPLOY.md) for hosting and
[docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) for what is still needed.
