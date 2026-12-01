/**
 * Site configuration.
 *
 * Everything an administrator is likely to change lives here: the
 * organisation's name, colours, contact details, social links, bank details
 * and payment keys. Edit this file, commit, and the site rebuilds.
 *
 * Values that are still placeholders are listed by `pnpm check:config`
 * (run from the repo root). Replace them before launch.
 */

export type SocialNetwork =
  | 'facebook'
  | 'instagram'
  | 'x'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'whatsapp-channel';

export interface BankAccount {
  bank: string;
  accountName: string;
  accountNumber: string;
}

export const site = {
  /** Full legal name as registered with CAC. */
  name: 'Anti-Organized-Harassment Advocacy Initiative',
  /** Short name used in the header, page titles and the footer. */
  shortName: 'AOHAI',
  /** Public URL of the site, without a trailing slash. */
  url: 'https://aohai.pages.dev',
  /** One sentence used for search engines and link previews. */
  description:
    'AOHAI works to end organized harassment and all forms of bullying, and to support the people it targets.',

  /**
   * When true, every block of placeholder copy shows a dashed note asking for
   * the real content. Turn off before launch.
   */
  showPlaceholderNotes: true,

  theme: {
    colors: {
      /** Shield blue from the crest. Header, hero, primary buttons. */
      primary: '#24247E',
      /** Darker blue for body text and the footer. */
      ink: '#15153F',
      /** Gold from the crest. Accents and buttons on dark backgrounds. */
      accent: '#F2BE2E',
      /** Gold dark enough to read as text on a light background. */
      accentText: '#7A5A00',
      /** Page background. */
      paper: '#FAFAFD',
      /** Soft blue-grey for section backgrounds and borders. */
      mist: '#E7E7F3',
    },
  },

  contact: {
    email: 'hello@example.org',
    phone: '+234 800 000 0000',
    /** WhatsApp number in international format, digits only. */
    whatsapp: '2348000000000',
    address: 'Office address, Abuja, FCT, Nigeria',
    /** Shown beside the phone number. */
    hours: 'Monday to Friday, 9am to 5pm',
  },

  /** Profiles with an empty url are hidden. */
  socials: [
    { network: 'facebook', url: '' },
    { network: 'instagram', url: '' },
    { network: 'x', url: '' },
  ] as { network: SocialNetwork; url: string }[],

  registration: {
    body: 'Corporate Affairs Commission',
    type: 'Incorporated Trustees',
    number: 'IT-000000',
  },

  /** Emergency line shown on the Get Help page and in the footer. */
  emergency: {
    number: '112',
  },

  contactForm: {
    /** Cloudflare Pages Function that emails the org inbox. */
    endpoint: '/api/contact',
  },

  donate: {
    currency: 'NGN',
    /** Suggested amounts in naira. */
    presets: [5000, 10000, 25000, 50000],
    minimum: 1000,
    /**
     * Paystack public key (starts with pk_live_ or pk_test_). Public keys are
     * safe to publish. Leave empty to hide card payments and show bank
     * transfer only.
     */
    paystackPublicKey: '',
    bankAccounts: [
      {
        bank: 'Bank name',
        accountName: 'Anti-Organized-Harassment Advocacy Initiative',
        accountNumber: '0000000000',
      },
    ] as BankAccount[],
  },

  /**
   * Review mode adds a "Suggest a change" button to every page so the
   * organisation can send feedback while the site is being built.
   * Switched on by the PUBLIC_REVIEW_MODE=true build variable; leave it off
   * for the launched site.
   */
  review: {
    enabled: import.meta.env.PUBLIC_REVIEW_MODE === 'true',
    /**
     * GitHub repo (owner/name) where feedback becomes an issue. Reviewers
     * need a GitHub account; leave empty to offer email/WhatsApp only.
     */
    githubRepo: '', // switched off for now; set to 'aohai-org/website' to offer GitHub issues
    /** Label added to feedback issues (applied only for repo collaborators). */
    githubLabel: 'review-feedback',
    /** WhatsApp number that receives feedback, international format, digits only. */
    whatsapp: '',
    /** Email address that receives feedback. */
    email: 'ndusunday@gmail.com',
  },

  i18n: {
    defaultLocale: 'en',
    /** Add a locale here and a matching dictionary in src/i18n/ to translate. */
    locales: [{ code: 'en', label: 'English' }],
  },
} as const;

export type Locale = (typeof site.i18n.locales)[number]['code'];
