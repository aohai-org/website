# Deployment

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
