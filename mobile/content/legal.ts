/**
 * Terms and privacy text. English only, and a DRAFT: it must be reviewed by a lawyer, and then
 * translated by a native speaker, before launch (see PLAN.md, "Before launch").
 * It describes what the app actually does today; update it whenever that changes.
 */

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDoc {
  updated: string;
  sections: LegalSection[];
}

export const LEGAL_DOCS: Record<'terms' | 'privacy', LegalDoc> = {
  terms: {
    updated: '2026-12-26',
    sections: [
      {
        heading: 'Who we are',
        body: 'NearHand is an app that connects people in Salem with part-time work and with tyre and puncture help nearby. These terms apply when you use the app.',
      },
      {
        heading: 'Your account',
        body: 'You sign in with your mobile number. One account can hold several roles: worker, business, rider and shop. You must give true details, and workers must be 18 or older.',
      },
      {
        heading: 'Jobs and shifts',
        body: 'Businesses set the work, hours and pay in each job ad. Workers agree to that when they apply or accept an invitation. NearHand is not the employer: the agreement is between the business and the worker.',
      },
      {
        heading: 'Puncture service',
        body: 'Shops set their own prices. When a mechanic comes to you, a visit fee is added and shown before you confirm. You can cancel free of charge until the mechanic arrives.',
      },
      {
        heading: 'Payments',
        body: 'Payments happen between the people involved, by UPI or cash. NearHand keeps a service fee where the screen says so before you confirm.',
      },
      {
        heading: 'Behaviour',
        body: 'Be respectful. Do not post false jobs, misuse other people’s details or ask for work that breaks the law. We may suspend accounts that do.',
      },
      {
        heading: 'Ending your account',
        body: 'You can delete your account at any time from Settings. Records the law requires us to keep, such as payments, are kept for as long as it requires.',
      },
    ],
  },
  privacy: {
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What we collect',
        body: 'Your mobile number; the profile details you enter for each role (such as name, area, skills, shop details and vehicle number); photos you choose to add; your jobs, requests, messages, ratings and payments in the app.',
      },
      {
        heading: 'Why we use it',
        body: 'To sign you in, show you suitable jobs or nearby help, let people you work with see what they need, keep records of payments, and keep the app safe.',
      },
      {
        heading: 'Who sees it',
        body: 'Businesses see the profile of workers who apply to them, and workers see the business. Shops see a rider’s area, landmark and vehicle for a call-out. Your phone number is never shown to other users.',
      },
      {
        heading: 'Location',
        body: 'Today the app uses the area and landmark you choose, not GPS. If we add GPS later, we will ask your permission first.',
      },
      {
        heading: 'ID photos',
        body: 'ID photos are used only to check identity and are not shown to other users. Until our servers are ready, photos stay on your phone.',
      },
      {
        heading: 'Your choices',
        body: 'You can change your profile, your alerts and your language at any time, and delete your account from Settings. You can ask us for a copy of your data or to correct it through Help.',
      },
      {
        heading: 'Contact',
        body: 'Questions about your data: use “Chat with us” under Help and support.',
      },
    ],
  },
};
