# Build plan

**Status: Phases 1 to 6 are built. All pass typecheck, lint and tests, and their screens have been checked in the browser at phone size in both themes. None has been run on an Android phone yet.**

## Phases

- [x] **1. Foundation**: monorepo, tokens, light and dark themes, fonts, four languages, UI components, component gallery
- [x] **2. Auth and onboarding**: splash, onboarding, OTP login (mock), role selection, profile setup for four roles
- [x] **3. Gig jobs, worker**: home feed, search and filters, job detail, apply, applications, invitations, check-in/out
- [x] **4. Gig jobs, business**: dashboard, post-job wizard, applicants, talent search, shifts and attendance, ratings
- [x] **5. Puncture service**: request flow, map and simulated tracking, nearby shops, partner screens
- [x] **6. Shared and polish**: premium restyle (pastel day, night glass), chat, notifications, wallet, reviews, settings, help, terms and privacy, delete account, referral, offline banner, EAS config, Play Store docs
- [ ] **7. Backend**: Node API, Drizzle on Neon, seed, OTP and JWT auth, Socket.io, Swagger, then switch screens off mock data. *Needs the Neon `DATABASE_URL`.*
- [ ] **8. Admin panel**: outline first, build on request

## Folder structure

```
mobile/
  app/              Expo Router screens
  components/ui/    design-system components
  components/features/   JobCard, ApplicantCard… (Phase 3 on)
  theme/            tokens, theme provider, fonts, contrast check
  i18n/locales/     en, ta, te, hi
  store/            Zustand stores
  services/ mocks/  API client and dummy data (Phase 2 on)
  ai/               future matching and voice agents
  config/           app name and flags
  assets/brand/     logo and icons
shared/             types, zod schemas, statuses, verticals, services, localities
backend/            Phase 7
docs/               Play Store checklist and data safety (Phase 6)
```

## Screens

| Area | Screens | Phase |
|---|---|---|
| Foundation | Component gallery, Not found | 1 |
| Auth | Splash, Onboarding, Phone, OTP, Role selection, Profile setup ×4 | 2 |
| Worker | Home, Search and filters, Job detail, My jobs, Invitation, Shift day, Earnings, Profile | 3 |
| Business | Dashboard, Post a job, Applicants, Compare, Talent search, Shifts, Payments, Profile | 4 |
| Customer | Home, Service selection, Finding mechanic, Nearby shops, Tracking, Vehicles, History | 5 |
| Partner | Requests, Incoming request, Active job, Earnings, Profile | 5 |
| Shared | Chat, Notifications, Wallet, Reviews, Plans, Referral, Settings, Delete account, Help, Terms, Privacy | 6 |

## Decisions

- **Text colours.** Some palette colours fail the WCAG AA rule when used as text (gold, teal and green on white; white on the violet end of the gradient). The palette is unchanged; `…Text` and `…Soft` partners were added, and gradients carrying text use a slightly deeper violet. A test enforces every pair.
- **Dark-mode primary buttons use dark text**, because white on `#7C70FF` fails AA.
- **Hero gradient is indigo**, following the palette. Section 4 of the brief also mentions navy.
- **Fonts follow the text, not the app language**, so a Tamil name looks right on an English screen.
- **Age is asked as a range**, with "Under 18" as a choice that blocks worker sign-up. It is self-declared; the ID check is what confirms it.
- **One account holds several roles.** A role exists once its profile is saved, and the mock keeps accounts on the phone by number.
- **Demo jobs are dated from today**, and each new worker starts with an invitation, a shift today and some history, so no screen is empty. Business names are invented.
- **Job matching is rule-based** (`mobile/ai/matching.ts`): skill, free time, distance, then pay. A future AI matcher can replace it behind the same interface.
- **Distances are straight lines between areas**, using approximate area centres. Real locations come with maps in Phase 5.
- **The 10% platform fee is added on top of wages**, so workers always receive the pay the ad promised.
- **Jobs posted on a phone appear in the worker feed on that phone.** Applications from that worker do not reach the business until the real backend (Phase 7).
- **Demo workers answer invitations by themselves** after a few seconds, and the screen says so.
- **Check-in does not check location yet**, and the screen says so.
- **Photos stay on the phone** until the backend has uploads (Phase 7).
- **The map is a drawn plan of Salem's areas**, not a street map, until a Maps API key is chosen. It needs no key and works on the web, where react-native-maps does not.
- **A rider's location is an area plus a landmark** ("opposite the post office"). GPS and a map pin come with real maps.
- **Tracking is simulated and runs faster than real life**: a request moves through accepted, on the way, arrived, fixing and done in under a minute, so the whole flow can be watched in a demo.
- **The rider pays the shop's price plus a ₹30 visit fee.** NearHand's 10% comes out of the shop's side. Both numbers are placeholders in `shared/src/roadside.ts`.
- **One call-out at a time** per rider. Cancelling is free until the mechanic arrives.
- **Demo shops answer riders' requests, and demo riders send requests to a shop that is online.** Shop names and riders are invented (`shared/src/seed/shops.ts`, `riders.ts`). A rider never reaches their own shop on the same phone; that needs the backend (Phase 7).
- **A shop with a 0 km radius is counter-only**: it is listed in nearby shops but gets no call-outs.
- **Phone numbers are never shown** to the other side. Calling through the app comes with the backend.
- **Moti 0.30** works but its types don't match React Native 0.88, so transitions go through `theme/motion.ts`.
- **Two looks, following the phone:** "pastel day" (soft lilac background, white glass cards) and "night glass" (deep indigo with a faint star field). Both sit on a drawn backdrop of soft colour glows (`components/ui/Backdrop.tsx`), set per theme in `theme/tokens.ts`.
- **Glass without real blur.** Cards and the tab bar use a translucent fill, a light edge and a sheen instead of a live blur, which is slow on low-cost phones. The tab bar is opaque so text never shows through it.
- **Icons sit in glossy "clay" orbs** (`IconOrb`) in six pastel tones. A test checks every tone's text and icon contrast.
- **Chat, notifications, wallet and reviews are demo data** per role. The other side answers a chat message after a few seconds, and the reply raises a notification. Wallet withdrawals and top-ups change the balance but move no money, and the screen says so.
- **Alert choices are saved on the phone** until push notifications exist (Phase 7).
- **Terms and privacy are an English draft** (`mobile/content/legal.ts`), marked as a draft in the app, open without signing in, and linked from the login screen.
- **Deleting an account removes everything stored for that number** on the phone. With the backend it will also delete the server copy.
- **The offline banner** listens to the network and pauses data refreshes until the phone is back online.
- **Builds run on demo data in every EAS profile**, because the app refuses to start without the mock until the real API exists.

## Deferred

- Lottie: used for the success screen. Onboarding and empty states use animated icons until final artwork exists.
- Real maps, GPS and a map pin for business, shop and rider locations: once a Maps API key is chosen. Profiles store an address and an area for now, and the app draws a plan of the areas.
- Calling the mechanic: Phase 7. Chat works, on demo data.
- Invoice as a PDF: after Phase 7. It is a screen for now.
- Plan limits and boost charges are shown but not enforced: they need real payments.
- Real payments, withdrawals to a bank and wallet top-ups: Phase 7, with a licensed payment provider.
- Push notifications: Phase 7. The notification list and alert choices are ready for them.
- Automatic SMS reading is wired in the code field but can only be tested once real SMS is sent (Phase 7).
- Real glass blur on sheets: only if it runs smoothly on a low-cost phone.
- Shared-element transition from job card to job page: Reanimated's version is still experimental, so it waits until it can be tried on a phone.
- A shared job link opened while signed out goes to login, then Home rather than the job.
- A web page for account deletion requests, which Play requires: Phase 7.
- Screen-reader pass on a real phone with TalkBack. Buttons and links have roles and labels, but it has not been tried with TalkBack.

## Before launch

- [x] App name confirmed: NearHand. The Android package name can never change after the first Play Store upload.
- [ ] Decide plan prices and limits, and the boost price. The ones in `shared/src/hiring.ts` are placeholders.
- [ ] Decide the call-out visit fee and the commission on puncture jobs (who pays it, and how much). Both are placeholders in `shared/src/roadside.ts`.
- [ ] Choose a maps provider and get an API key.
- [ ] Check the women-only shift option against Indian law on job advertisements.
- [ ] Have native speakers review the Tamil, Telugu and Hindi text.
- [ ] Get legal advice before storing Aadhaar images: Indian law restricts how they may be collected and kept. Masked Aadhaar or another ID may be safer.
- [ ] Replace the placeholder logo in `mobile/assets/brand/`.
- [ ] Have a lawyer review the terms and privacy policy, then publish them on a web page. Translate them once reviewed.
- [ ] Work through `docs/play-store.md` and `docs/data-safety.md`.
