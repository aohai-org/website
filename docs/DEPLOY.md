# Deployment

## Temporary review site (GitHub Pages)

Until Cloudflare Pages is ready, `.github/workflows/review-site.yml` publishes
the site to `https://aohai-org.github.io/website/` on every push to `main`,
with the "Suggest a change" button switched on.

1. The repo must be **public** (GitHub Pages is free only for public repos).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. The Actions tab shows the run; the link appears on it.

The contact form cannot send from GitHub Pages. Delete the workflow once the
site moves to Cloudflare.

## Production (Cloudflare Pages)

The site is hosted on **Cloudflare Pages**: free, fast in Nigeria, builds on
every push, and runs the contact-form function. Until the domain is ready it
lives at `https://<project>.pages.dev`.

## One-time setup

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** →
   **Connect to Git** → choose `aohai-org/website`.
2. Build settings:

   | Setting | Value |
   | --- | --- |
   | Framework preset | None |
   | Root directory | `apps/web` |
   | Build command | `pnpm install --frozen-lockfile && pnpm build` |
   | Build output directory | `dist` |

3. **Settings → Variables and secrets** (Production):

   | Name | Value | Notes |
   | --- | --- | --- |
   | `NODE_VERSION` | `22` | |
   | `PNPM_VERSION` | `10.28.0` | |
   | `PUBLIC_REVIEW_MODE` | `true` | Remove at launch |
   | `CONTACT_TO` | org inbox | Receives form messages |
   | `CONTACT_FROM` | `AOHAI website <web@your-domain>` | Must be a verified sender |
   | `MAIL_PROVIDER` | `resend` | |
   | `RESEND_API_KEY` | secret | Encrypt it |

4. Save and **Retry deployment**.

## Events and the staff area

Events, RSVPs, volunteer sign-ups and the staff area at `/admin/` need a
database (Cloudflare D1) and staff sign-in (Cloudflare Access). Both are free
at AOHAI's size. On the GitHub Pages review site the Events page shows
"Events could not be loaded", because GitHub Pages has no server.

### 1. Database

```sh
cd apps/web
npx wrangler login
npx wrangler d1 create aohai          # prints a database_id
```

Paste the `database_id` into `apps/web/wrangler.toml`, commit, then create the
tables:

```sh
pnpm db:migrate:remote
```

In the Pages project, **Settings → Bindings → D1 database**: variable name
`DB`, database `aohai`.

### 2. Staff sign-in (Cloudflare Access)

1. Cloudflare dashboard → **Zero Trust**. Choose a team name, e.g. `aohai`
   (your team domain becomes `aohai.cloudflareaccess.com`). The free plan
   covers up to 50 staff.
2. **Settings → Authentication → Login methods**: keep **One-time PIN**.
   Staff get a 6-digit code by email; no passwords.
3. **Access → Applications → Add → Self-hosted**:
   - Name: `AOHAI staff area`
   - Domains: the site's domain with path `admin`, and again with path
     `api/admin` (two entries).
   - Policy: **Allow**, include **Emails ending in** `@` … or simply
     **Everyone**. Who is *staff* is decided by the staff list inside the
     site, so Access only needs to confirm the email address is real.
4. Copy the application's **Audience (AUD) tag**.
5. Pages project → **Settings → Variables and secrets**:

   | Name | Value |
   | --- | --- |
   | `ACCESS_TEAM_DOMAIN` | `aohai.cloudflareaccess.com` |
   | `ACCESS_AUD` | the AUD tag |
   | `BOOTSTRAP_ADMIN_EMAIL` | the first admin's email |

6. Redeploy, open `/admin/`, sign in with the bootstrap email. That person
   becomes the first admin and adds everyone else under **Staff**.

The API checks the Access token's signature on every request, so the staff
area stays closed even if the Access application is misconfigured.

### Data retention

RSVPs and event volunteers are deleted `RETENTION_DAYS` (30, set in
`wrangler.toml`) days after the event ends. Declined general volunteers go
after the same period. The clean-up runs at most once a day, triggered by site
traffic, and each run appears under **Activity** in the staff area.

### Local development

```sh
cd apps/web
cp .dev.vars.example .dev.vars
pnpm db:migrate:local
pnpm dev:full                 # http://localhost:8788, staff area at /admin/
```

Locally you are signed in as `DEV_STAFF_EMAIL`; nothing else changes.

## Domain

When the domain is registered: Pages project → **Custom domains** → add it,
then update `url` in `site.config.ts`.

## Changing email provider

Add an adapter in `packages/mailer/src/index.ts`, set `MAIL_PROVIDER` to its
name, and set its key. Nothing else changes.
