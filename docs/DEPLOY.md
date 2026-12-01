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

## Domain

When the domain is registered: Pages project → **Custom domains** → add it,
then update `url` in `site.config.ts`.

## Changing email provider

Add an adapter in `packages/mailer/src/index.ts`, set `MAIL_PROVIDER` to its
name, and set its key. Nothing else changes.
