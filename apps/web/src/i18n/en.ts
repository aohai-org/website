/**
 * English copy for the whole site.
 *
 * To translate, copy this file to e.g. `ha.ts`, translate the values (keep
 * the keys), register it in `src/i18n/index.ts`, and add the locale to
 * `site.config.ts`.
 *
 * The vision, mission and objectives are the organisation's adopted wording.
 * Do not edit them without approval from the board.
 */

const en = {
  meta: {
    htmlLang: 'en-NG',
  },

  nav: {
    home: 'Home',
    about: 'About us',
    work: 'What we do',
    help: 'Get help',
    involved: 'Get involved',
    events: 'Events',
    news: 'News',
    contact: 'Contact',
    donate: 'Donate',
    menu: 'Menu',
    close: 'Close',
    skip: 'Skip to main content',
  },

  quickExit: {
    label: 'Leave this site',
    hint: 'Opens a weather page in this tab. You can also press Esc twice.',
  },

  placeholder: {
    note: 'Placeholder. Replace with real content before launch.',
    photo: 'Photo placeholder',
  },

  vision:
    'A world free from organized harassment and all forms of bullying — where every person lives in safety, dignity, freedom, and peace, and where no targeted individual is ever isolated, silenced, or left to suffer alone.',

  mission:
    'To raise awareness about organized harassment and all forms of bullying, support, protect, and empower victims, demand justice and accountability, promote strong laws and human rights, and build a united national and international network working for a safe, peaceful, and dignified society for all.',

  objectives: [
    'Raise Awareness About Organized Harassment.',
    'Support and Protect Victims.',
    'Demand Justice for Victims.',
    'Discourage Participation in Organized Harassment.',
    'Reintegrate Targeted Individuals into Society.',
    'Encourage Strong Laws Against Organized Harassment.',
    'Promote Dissolution of Institutions That Participate in Organized Harassment.',
    'Advocate Against All Forms of Bullying.',
    'Provide Counselling and Psychosocial Support.',
    'Document and Report Cases of Organized Harassment.',
    'Build a Network of Supporters and Advocates.',
    'Educate Communities, Schools, and Workplaces.',
    'Promote Mental Health and Wellbeing.',
    'Protect Human Rights and Human Dignity.',
    'Empower Victims with Knowledge and Skills.',
    'Partner with Government, NGOs, and International Bodies.',
    'Advocate for Victim Protection and Rehabilitation Programs.',
    'Promote Research and Policy Development.',
    'Promote Peace, Unity, and Social Justice.',
    'Encourage Whistleblowing and Safe Reporting.',
  ],

  /**
   * The 20 objectives grouped into programme areas for the What We Do page.
   * `objectives` holds 1-based objective numbers.
   */
  programmes: [
    {
      id: 'awareness',
      title: 'Awareness and education',
      body: 'We explain what organized harassment and bullying look like, so that people can recognise it early and refuse to take part in it. We take this into communities, schools and workplaces.',
      objectives: [1, 4, 8, 12],
    },
    {
      id: 'support',
      title: 'Support for victims',
      body: 'We listen, we believe people, and we help them find their footing again: counselling, psychosocial support, practical skills, and a way back into community life.',
      objectives: [2, 5, 9, 13, 15],
    },
    {
      id: 'justice',
      title: 'Justice, law and policy',
      body: 'We push for accountability when people are harmed, for laws that name and punish organized harassment, and for research that gives lawmakers something solid to work from.',
      objectives: [3, 6, 7, 17, 18],
    },
    {
      id: 'reporting',
      title: 'Documentation and safe reporting',
      body: 'We help people keep careful records of what is happening to them, and we make it safer for witnesses and insiders to speak up.',
      objectives: [10, 20],
    },
    {
      id: 'network',
      title: 'A network that stands together',
      body: 'We bring supporters, advocates, NGOs, government and international bodies into one network, so that no one facing this has to stand alone.',
      objectives: [11, 14, 16, 19],
    },
  ],

  home: {
    title: 'Standing with people facing organized harassment and bullying',
    heroHeading: 'No one should be isolated, silenced, or left to suffer alone.',
    heroBody:
      'AOHAI is a Nigerian advocacy initiative working to end organized harassment and all forms of bullying. We support the people it targets, and we push for justice, better laws and safer communities.',
    heroPrimary: 'Talk to us',
    heroSecondary: 'Support our work',

    visionHeading: 'Our vision',
    missionHeading: 'Our mission',

    workHeading: 'What we do',
    workIntro:
      'Our twenty objectives fall into five areas of work.',
    workLink: 'See all our objectives',

    helpHeading: 'If this is happening to you',
    helpBody:
      'You are not imagining how hard this is, and you do not have to work it out alone. Here is where to start.',
    helpSteps: [
      {
        title: 'Write it down',
        body: 'Keep a dated record of each incident: what happened, where, who was involved, and anyone who saw it. Save screenshots and messages.',
      },
      {
        title: 'Tell someone you trust',
        body: 'A friend, a family member, a colleague, a religious leader. Being heard makes the next step easier.',
      },
      {
        title: 'Reach out to us',
        body: 'Send us a message. You choose how much to share and how we contact you.',
      },
    ],
    helpLink: 'Read the full guide',

    donateHeading: 'Help us be there when someone reaches out',
    donateBody:
      'Your gift pays for counselling sessions, legal referrals, and the outreach that helps people recognise harassment before it isolates someone.',
    donateCta: 'Donate',

    involvedHeading: 'Join the network',
    involvedBody:
      'Volunteers, counsellors, lawyers, teachers, journalists and organisations all have a part to play.',
    involvedCta: 'Ways to get involved',
  },

  about: {
    title: 'About us',
    intro:
      'The Anti-Organized-Harassment Advocacy Initiative (AOHAI) is a registered Nigerian non-profit working against organized harassment and all forms of bullying.',
    storyHeading: 'Why we started',
    story: [
      'This is where AOHAI’s founding story goes: who started it, what they saw happening, and why they decided something had to be done. Two or three short paragraphs work best.',
      'A good story is specific. It names a moment or a pattern the founders noticed, and it says what changed for them.',
    ],
    visionHeading: 'Our vision',
    missionHeading: 'Our mission',
    objectivesHeading: 'Our objectives',
    objectivesIntro: 'These are the twenty objectives in our founding documents.',
    teamHeading: 'Our people',
    teamIntro:
      'AOHAI is run by a board of trustees and a team of volunteers.',
    team: [
      { name: 'Full name', role: 'Chair, Board of Trustees' },
      { name: 'Full name', role: 'Secretary' },
      { name: 'Full name', role: 'Trustee' },
      { name: 'Full name', role: 'Programmes lead' },
    ],
    registrationHeading: 'Registration',
    registrationBody: (type: string, body: string, number: string) =>
      `Registered as ${type} with the ${body}, registration number ${number}.`,
  },

  work: {
    title: 'What we do',
    intro:
      'Our work falls into five areas. Each one carries a set of the objectives in our founding documents; the numbers refer to that list.',
    objectivesLabel: 'Objectives',
    programmeNote:
      'Describe one or two concrete activities under this area here, e.g. a school talk series, a monthly support circle, or a policy brief.',
  },

  help: {
    title: 'Get help',
    intro:
      'If someone, or a group of people, is deliberately making your life difficult — following you, spreading rumours, turning others against you, pushing you out of work or out of your community — this page is for you.',
    dangerHeading: 'If you are in danger right now',
    dangerBody: (n: string) =>
      `Call ${n}, Nigeria’s emergency number. It is free from any phone.`,
    stepsHeading: 'What you can do',
    steps: [
      {
        title: 'Keep a record',
        body: 'Write down each incident as soon as you can: the date, time, place, what was said or done, who was involved, and who saw it. Save screenshots, voice notes and messages, and back them up somewhere other than your phone.',
      },
      {
        title: 'Tell someone you trust',
        body: 'Choose one or two people you trust and tell them what is happening. They can be witnesses, and they can check in on you.',
      },
      {
        title: 'Look after your health',
        body: 'Long-term harassment affects sleep, appetite and mood. If you are struggling, see a doctor or a counsellor. Asking for help is a sensible step, not a weakness.',
      },
      {
        title: 'Talk to us',
        body: 'Send us a message through the contact form, by email or on WhatsApp. You can stay anonymous. Someone from our team will read it and decide with you what to do next.',
      },
    ],
    safetyHeading: 'Staying safe while you use this site',
    safetyBody:
      'If you think someone checks your phone or computer, use a private or incognito window, or clear your browsing history after your visit. The “Leave this site” button at the bottom of the screen takes you straight to a weather page.',
    contactCta: 'Send us a message',
    whatsappCta: 'Message us on WhatsApp',
  },

  involved: {
    title: 'Get involved',
    intro:
      'AOHAI is young, and it grows through the people who join it. Here is how you can help.',
    ways: [
      {
        id: 'volunteer',
        title: 'Volunteer',
        body: 'Help with outreach, events, research or admin. We especially need counsellors, lawyers, teachers and people who can write.',
        cta: 'Fill in the volunteer form',
      },
      {
        id: 'partner',
        title: 'Partner with us',
        body: 'NGOs, schools, employers, faith groups and government agencies: let’s talk about running awareness sessions or referring people to each other.',
        cta: 'Start a partnership',
      },
      {
        id: 'donate',
        title: 'Give',
        body: 'Donations pay for counselling, legal referrals and outreach. Any amount helps.',
        cta: 'Donate',
      },
      {
        id: 'share',
        title: 'Spread the word',
        body: 'Follow us and share what we post. The more people recognise organized harassment, the harder it is to hide.',
        cta: 'Follow AOHAI',
      },
    ],
  },

  donate: {
    title: 'Donate',
    intro:
      'AOHAI is funded by people who believe nobody should face harassment alone. Your gift goes straight into our work with victims and our campaigns for change.',
    usesHeading: 'What your gift does',
    uses: [
      { amount: 5000, body: 'covers transport for a victim to reach a counsellor or a lawyer.' },
      { amount: 25000, body: 'pays for a counselling session with a qualified professional.' },
      { amount: 50000, body: 'funds an awareness session at a school or workplace.' },
    ],
    usesNote:
      'These figures are examples. Replace them with real costs from AOHAI’s programme budget.',
    cardHeading: 'Give by card, bank or USSD',
    amountLabel: 'Choose an amount',
    customLabel: 'Other amount',
    nameLabel: 'Your name (optional)',
    emailLabel: 'Email address',
    emailHint: 'Paystack sends your receipt here.',
    submit: (amount: string) => `Donate ${amount}`,
    submitNoAmount: 'Donate',
    minimumError: (min: string) => `Enter at least ${min}.`,
    emailError: 'Enter an email address so Paystack can send your receipt.',
    processing: 'Opening Paystack…',
    success: 'Thank you. Your donation went through and a receipt is on its way to your email.',
    cancelled: 'Payment was cancelled. Nothing was charged.',
    failed: 'Paystack could not be reached. Check your connection and try again, or give by bank transfer.',
    securedBy: 'Payments are processed securely by Paystack. We never see your card details.',
    cardUnavailable:
      'Card payments are not set up yet. Please give by bank transfer for now.',
    bankHeading: 'Give by bank transfer',
    bankAccountName: 'Account name',
    bankAccountNumber: 'Account number',
    bankBank: 'Bank',
    copy: 'Copy',
    copied: 'Copied',
    bankNote: (email: string) =>
      `After a transfer, email ${email} with your name and the amount so we can thank you and send a receipt.`,
    trustHeading: 'Where the money goes',
    trustBody: (type: string, body: string, number: string) =>
      `AOHAI is registered as ${type} with the ${body} (${number}). We will publish an annual report of income and spending on this site.`,
  },

  events: {
    title: 'Events',
    intro: 'Outreaches, talks and meetings. Come along, or help us run them.',
    upcoming: 'Upcoming events',
    past: 'Past events',
    homeHeading: 'Upcoming events',
    homeAll: 'See all events',
    loading: 'Loading events…',
    loadError: 'Events could not be loaded. Check your connection and refresh the page.',
    none: 'No events are planned right now. Follow us to hear about the next one.',
    noneCta: 'Offer to volunteer',
    details: 'Details and sign-up',
    back: 'All events',
    notFound: 'This event does not exist or has been removed.',
    cancelled: 'Cancelled',
    when: 'When',
    where: 'Where',
    attending: (n: number) => (n === 1 ? '1 person attending' : `${n} people attending`),
    spotsLeft: (n: number) => (n === 1 ? '1 place left' : `${n} places left`),
    full: 'This event is full.',
    volunteersNeeded: (n: number) => `We need ${n} volunteers`,
    rsvpHeading: 'Attend this event',
    rsvpIntro: 'Register so we know how many people to expect and can tell you if anything changes.',
    rsvpSubmit: 'Register to attend',
    rsvpDone: 'You’re registered. We’ll contact you if anything about the event changes.',
    rsvpClosed: 'Registration for this event is closed.',
    volunteerHeading: 'Volunteer at this event',
    volunteerIntro: 'The event lead will review your offer and contact you with the next steps, including the volunteers’ WhatsApp group.',
    volunteerSubmit: 'Offer to volunteer',
    volunteerDone: 'Thank you for offering to help. The event lead will contact you soon.',
    volunteerClosed: 'We have enough volunteers for this event.',
    pastNote: 'This event has already taken place.',
  },

  volunteer: {
    heading: 'Volunteer with AOHAI',
    intro: 'Tell us about yourself and how you would like to help. Someone from the team will contact you.',
    done: 'Thank you. We have your details and someone from the team will contact you soon.',
  },

  person: {
    name: 'Full name',
    phone: 'Phone number',
    phoneHint: 'We may call you or send a WhatsApp message about this.',
    email: 'Email address',
    note: 'How would you like to help?',
    noteHint: 'Optional. For example: logistics, photography, counselling, speaking, first aid.',
    consent: 'I agree that AOHAI may use these details to contact me about this, as described in the {link}.',
    consentLink: 'privacy policy',
    sending: 'Sending…',
    errors: {
      name: 'Enter your name.',
      phone: 'Enter a phone number, e.g. 0803 123 4567.',
      email: 'Enter an email address, e.g. name@example.com.',
      consent: 'Tick the box to agree to how we use your details.',
      full: 'Sorry, the event filled up before your registration arrived.',
      closed: 'Sign-up for this has just closed.',
      network: 'Your details could not be sent. Check your connection and try again.',
    },
  },

  news: {
    title: 'News',
    intro: 'Updates on our work, events and campaigns.',
    empty: 'Nothing here yet. Our first updates will appear here soon.',
    emptyCta: 'Follow us for updates',
    readMore: 'Read',
    back: 'All news',
  },

  contact: {
    title: 'Contact us',
    intro:
      'Write to us about anything: if you need help, want to volunteer, or want to work with us. Everything you send goes only to AOHAI’s team.',
    form: {
      topic: 'What is this about?',
      topics: {
        help: 'I need help',
        volunteer: 'I want to volunteer',
        partner: 'Partnership',
        media: 'Media enquiry',
        other: 'Something else',
      },
      name: 'Your name',
      nameHint: 'Optional. You can stay anonymous.',
      replyTo: 'How should we reply?',
      replyToHint: 'An email address or phone number. Leave it blank if you don’t want a reply.',
      message: 'Your message',
      messageHint: 'Share only what you are comfortable sharing.',
      /** {link} is replaced with a link labelled `consentLink`. */
      consent: 'I agree that AOHAI may use these details to respond to me, as described in the {link}.',
      consentLink: 'privacy policy',
      submit: 'Send message',
      sending: 'Sending…',
      sent: 'Message sent. Thank you for reaching out. If you left contact details, someone from our team will get back to you.',
      sendAnother: 'Send another message',
      errorMessage: 'Write a message before sending.',
      errorConsent: 'Tick the box to agree to how we use your details.',
      errorNetwork: (email: string) =>
        `Your message could not be sent. Check your connection and try again, or email us at ${email}.`,
    },
    otherHeading: 'Other ways to reach us',
    email: 'Email',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    address: 'Office',
  },

  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated',
    sections: [
      {
        heading: 'Who we are',
        body: [
          'This website is run by the Anti-Organized-Harassment Advocacy Initiative (AOHAI). We are responsible for any personal data you share with us through it.',
        ],
      },
      {
        heading: 'What we collect',
        body: [
          'When you use the contact form we receive what you type into it: your message, the topic, and any name or contact details you choose to give. You can leave your name and contact details out.',
          'When you register for an event or offer to volunteer, we receive your name, phone number and email address, and anything you add about how you would like to help.',
          'When you donate by card, Paystack processes the payment. We receive your name, email address and the amount, but never your card details.',
          'This site does not use advertising or tracking cookies.',
        ],
      },
      {
        heading: 'How we use it',
        body: [
          'We use your details only to reply to you, to support you if you asked for help, and to send donation receipts. We do not sell or share your data with anyone outside AOHAI unless the law requires it or you ask us to, for example when we refer you to a lawyer or counsellor.',
        ],
      },
      {
        heading: 'How long we keep it',
        body: [
          'We keep messages for as long as we are helping you, and delete them when they are no longer needed. Event registrations and volunteer offers for an event are deleted automatically 30 days after the event. Only AOHAI staff running an event can see who registered; the public sees only the number of people attending. Donation records are kept for as long as Nigerian law requires for financial records.',
        ],
      },
      {
        heading: 'Your rights',
        body: [
          'Under the Nigeria Data Protection Act 2023 you can ask to see the data we hold about you, ask us to correct or delete it, and complain to the Nigeria Data Protection Commission. To make a request, email us.',
        ],
      },
    ],
    reviewNote:
      'This policy is a starting draft. Have it reviewed against the Nigeria Data Protection Act before launch.',
  },

  footer: {
    tagline:
      'Working to end organized harassment and all forms of bullying in Nigeria and beyond.',
    explore: 'Explore',
    reach: 'Reach us',
    follow: 'Follow us',
    privacy: 'Privacy policy',
    emergency: (n: string) => `In danger? Call ${n}.`,
    copyright: (year: number, name: string) => `© ${year} ${name}`,
    language: 'Language',
  },

  notFound: {
    title: 'Page not found',
    body: 'This page doesn’t exist or has moved.',
    cta: 'Go to the home page',
  },
};

export default en;
export type Dictionary = typeof en;
