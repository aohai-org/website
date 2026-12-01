# Launch checklist

Everything the site still needs before it goes public. `pnpm check:config`
lists the placeholder values that remain in `site.config.ts`.

## Donations (highest priority)

- [ ] **Corporate bank account** in the exact registered name. Paystack only
      activates a business whose bank account name matches the CAC certificate.
- [ ] **Paystack account** registered as *Incorporated Trustees*. Documents:
      CAC certificate, Form CAC IT/1, CAC/IT number, TIN, proof of address
      (utility bill), and details and BVN of at least two trustees.
- [ ] **SCUML certificate** (EFCC). Paystack needs it before a non-profit can
      take payments from abroad, e.g. the diaspora.
- [ ] Paystack **public key** → `donate.paystackPublicKey`.
- [ ] Bank name and account number → `donate.bankAccounts`.
- [ ] Real costs for the "What your gift does" examples (Donate page).
- [ ] Decide whether to offer monthly giving (needs Paystack plans; not built yet).

## Organisation details

- [ ] CAC/IT registration number → `registration.number`.
- [ ] Org email, phone, WhatsApp number, office address and hours.
- [ ] Social media profile links.
- [ ] Domain name.

## Content

- [ ] Founding story (About page).
- [ ] Trustees and team: names, roles, photos.
- [ ] One or two concrete activities per programme area (What we do page).
- [ ] Photos of real people and events.
- [ ] Logo source file (SVG or high-resolution PNG with transparent
      background). The current files are cut from a WhatsApp JPEG.
- [ ] Privacy policy reviewed against the Nigeria Data Protection Act 2023.

## Contact form

- [ ] Email provider account (Resend, free tier is enough) with the domain
      verified, then `CONTACT_TO`, `CONTACT_FROM`, `RESEND_API_KEY` on Cloudflare.
- [ ] Agree who reads messages marked "I need help" and how fast they reply.

## Events and staff area

- [ ] Cloudflare D1 database created and migrated (docs/DEPLOY.md).
- [ ] Cloudflare Access set up; first admin signed in.
- [ ] Staff added with the right roles (admin or event lead).
- [ ] Agree how long sign-up data is kept (default: 30 days after each event).

## Switch-off before launch

- [ ] `showPlaceholderNotes: false`
- [ ] Remove `PUBLIC_REVIEW_MODE` on Cloudflare
- [ ] Rotate the GitHub token used during the build
