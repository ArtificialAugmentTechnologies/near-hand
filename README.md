# Gig & Local Services App

Android app for part-time jobs, hiring and puncture help, starting in Salem. See [PLAN.md](PLAN.md) for status.

## Run it

Needs [Node.js 24 LTS](https://nodejs.org).

```bash
npm install
npm run mobile     # then scan the QR code with Expo Go on an Android phone
npm run web        # or open http://localhost:8081/phone.html for a phone-sized preview
```

## Check it

```bash
npm run typecheck
npm run lint
npm test
```

## Where things are

| To change… | Edit |
|---|---|
| App name, package name, link scheme | `mobile/config/identity.json` |
| Colours, spacing, type sizes | `mobile/theme/tokens.ts` |
| Text in any language | `mobile/i18n/locales/*.json` |
| Job and service categories | `shared/src/verticals.ts` |
| Job templates, plans and prices | `shared/src/hiring.ts` |
| Demo jobs, businesses, workers, tyre shops and riders | `shared/src/seed/` |
| Logo and icons (placeholders for now) | `mobile/assets/brand/` |
| Background glows, glass and icon tones | `mobile/theme/tokens.ts` (`backdrops`, `glass`, `tones`) |
| Terms and privacy text (draft) | `mobile/content/legal.ts` |
| Android build profiles | `mobile/eas.json` |

## Release

See [docs/play-store.md](docs/play-store.md) for the Play Store checklist and [docs/data-safety.md](docs/data-safety.md) for the data safety answers.
