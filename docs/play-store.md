# Play Store release checklist

What is needed to put NearHand on Google Play. Items marked **(Phase 7)** need the real backend first.

## One-time setup

- [ ] Google Play developer account for the company (one-time fee, identity check for an organisation account takes a few days).
- [ ] Expo account; run `npx eas login` and `npx eas init` in `mobile/` to link the project.
- [ ] Package name is `com.artificialaugment.nearhand` (`mobile/config/identity.json`). **It can never change after the first upload.**
- [ ] Let Google manage the app signing key (Play App Signing). EAS creates and stores the upload key.

## Builds

Profiles live in `mobile/eas.json`:

| Profile | Output | Use |
|---|---|---|
| `development` | APK with dev client | Day-to-day testing on a phone with live reload |
| `preview` | APK | Sharing a test build with the team, no store needed |
| `production` | App bundle (AAB) | Uploading to Play. Version code goes up by itself. |

```
cd mobile
npx eas build --profile preview --platform android
npx eas build --profile production --platform android
npx eas submit --profile production --platform android
```

`submit` sends the build to the **internal testing** track as a draft. Promote it from the Play Console.

- [ ] **(Phase 7)** Switch `EXPO_PUBLIC_USE_MOCK_API` to `"false"` in the `production` profile and set `EXPO_PUBLIC_API_URL`. Until the backend exists every build runs on demo data.
- [ ] Raise `version` in `mobile/app.config.ts` for each public release (users see this number; the version code is separate).

## Store listing

- [ ] App name: NearHand (30 characters max).
- [ ] Short description (80 max). Draft: *Local gig jobs and roadside puncture help in Salem, in your language.*
- [ ] Full description (4000 max), in English first; Tamil, Telugu and Hindi listings once the translations are reviewed.
- [ ] App icon 512×512 PNG. **Replace the placeholder logo first** (`mobile/assets/brand/`).
- [ ] Feature graphic 1024×500.
- [ ] At least 4 phone screenshots (the web screenshots are a starting point but should be retaken on a phone): worker home, job page, business dashboard, puncture request, tracking.
- [ ] Category: Business (or Maps & Navigation if the puncture service leads). Tags: jobs, roadside assistance.
- [ ] Contact email and a support website or page.

## Policy forms in the Play Console

- [ ] **Privacy policy URL.** The in-app text (`mobile/content/legal.ts`) is a draft. It must be reviewed by a lawyer and published on a public web page.
- [ ] **Data safety form.** Answers are prepared in [data-safety.md](data-safety.md).
- [ ] **Account deletion.** The app has *Settings → Delete account*. Play also asks for a web link where people can request deletion without the app. **(Phase 7)** needs a small page and a backend endpoint.
- [ ] **Content rating** questionnaire (IARC). Expected: Everyone / 3+. There is user chat, so answer "Yes" to users interacting.
- [ ] **Target audience:** 18 and over. Worker sign-up already blocks under-18s.
- [ ] **Ads:** No ads.
- [ ] **Government apps / financial features:** Not a government app. Payments are in-app wallet only for now; once real payments arrive **(Phase 7)**, declare them and use a licensed payment provider.
- [ ] **Permissions:** camera only (profile and ID photos). Location will be added with real maps; it needs a prominent in-app explanation before the system prompt.
- [ ] **Job listings:** Google's policy on employment apps requires real, verified employers. Business verification (GST or shop licence) must work before public launch.

## Testing tracks

1. **Internal testing**: up to 100 testers by email. No review wait. Start here.
2. **Closed testing**: new personal developer accounts must run a closed test with at least 12 testers for 14 days before production. An organisation account is exempt, which is one more reason to register as a company.
3. **Production**: staged rollout, starting at 10–20%.

## Before each release

- [ ] `npm run typecheck`, `npm run lint` and `npm test` pass in `mobile/`.
- [ ] Click through on a real low-cost Android phone (2–3 GB RAM): sign up, one job flow, one puncture flow, both themes, one non-English language.
- [ ] Check the app works with the network off (the offline banner shows and nothing crashes).
- [ ] Release notes written in all listing languages.
