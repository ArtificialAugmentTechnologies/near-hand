# Play Store data safety answers

Prepared answers for the **Data safety** form in the Play Console. They describe the app **once the backend is live (Phase 7)**. Today every piece of data stays on the phone, so recheck each line against the real backend before submitting.

> This is a working draft, not legal advice. Have it checked together with the privacy policy.

## Overview questions

| Question | Answer |
|---|---|
| Does the app collect or share any of the required user data types? | Yes |
| Is all user data encrypted in transit? | Yes (HTTPS only; the backend must refuse plain HTTP) |
| Do you provide a way for users to request that their data be deleted? | Yes: in the app (*Settings → Delete account*) and on a web page **(Phase 7)** |
| Has the app been independently security reviewed? | No (optional) |

## Data collected

"Collected" means it leaves the phone and reaches NearHand's servers. Nothing is sold, and nothing is used for ads.

| Play category | Data type | Who | Required? | Purpose | Shared with others? |
|---|---|---|---|---|---|
| Personal info | Name | All roles | Required | App functionality, account management | Shown to the other side of a job or call-out (business ↔ worker, rider ↔ shop) |
| Personal info | Phone number | All roles | Required | Account management (OTP sign-in), fraud prevention | No. Phone numbers are never shown to other users. Sent to the SMS provider to deliver the code. |
| Personal info | Address | Business, shop | Required | App functionality | Shown to workers and riders |
| Personal info | Other info: age range, gender (optional), occupation, emergency contact | Worker | Age range and emergency contact required, gender optional | App functionality, safety | Age range and gender may be shown to businesses; emergency contact is never shown |
| Personal info | Other info: GST number | Business | Optional | Fraud prevention (business verification) | No |
| Location | Approximate location (area of Salem chosen from a list) | All roles | Required | App functionality (nearby jobs and shops) | Area shown to the other side |
| Financial info | Purchase history / other financial info (wallet entries, shift pay, call-out payments) | All roles | Collected when used | App functionality | Payment provider only, once real payments exist |
| Messages | Other in-app messages (chat) | All roles | Optional | App functionality, support | Delivered to the person messaged; support staff for help-desk chats |
| Photos and videos | Photos (profile photo; ID photo for workers and shops) | Worker, shop: ID required; profile photo optional for all | Mixed | App functionality, fraud prevention (identity check) | Profile photo shown to others; ID photo never shown |
| App activity | Other user-generated content (job posts, reviews, ratings) | All roles | Optional | App functionality | Shown publicly inside the app |
| App info and performance | Crash logs, diagnostics | Only if a crash reporter is added | — | Analytics | Decide when choosing a tool; none is installed today |

### Not collected

- Precise (GPS) location. **This changes** when real maps arrive: update the form then, and add an in-app explanation before asking for the permission.
- Contacts, call logs, SMS content. The sign-in code is offered by Android's autofill (`autoComplete="sms-otp"`), which needs no SMS permission; the app never reads the inbox.
- Email, web history, health, fitness, audio, files, calendar, device IDs for ads.

## Sensitive items to settle before submitting

- **ID photos.** Indian law restricts collecting and storing Aadhaar images. Prefer masked Aadhaar or another ID, store them encrypted, limit who on the team can view them, and delete them once verification is done. See *Before launch* in `PLAN.md`.
- **Vehicle number** (customers, optional). Play has no exact category; declare it under *Personal info → Other info*.
- **Retention.** State in the privacy policy how long data is kept after an account is deleted (for example, payment records kept as tax law requires, everything else removed within 30 days).
- **Processors.** List the SMS provider, hosting (Neon database), payment provider and any crash reporter in the privacy policy.

## Permissions declared in the app

| Permission | Why | Asked when |
|---|---|---|
| Camera | Profile and ID photos | When the person taps to take a photo |
| Internet, network state | Talking to the server, showing the offline banner | Granted at install, no prompt |

Microphone is switched off in the image picker config. Location is not requested yet.
