# Data model (Firestore, Realtime Database, Cloud Storage)

Part of the backend architecture (`BACKEND_ARCHITECTURE.md`). Shapes follow the Zod schemas in `packages/contracts`.

- **Money:** integer paisa.
- **Times:** Firestore timestamps (UTC), shown in Asia/Karachi.
- **IDs:** Firebase uids for people, UUIDv7 for everything shown in a URL, `DH-xxxxx` for display only.

Each phase adds only the collections it needs, as listed below.

## 1. Firestore collections

| Collection / document                                                                                            | Holds                                                                                                                          | Written by                                  | Read by (rules)                                    | Phase |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | -------------------------------------------------- | ----- |
| `users/{uid}`                                                                                                    | role, status, name, email, phone (E.164), care profile, referral code, sessionEpoch                                            | functions; owner (whitelisted profile keys) | owner; admins (`customers`)                        | 6     |
| `users/{uid}/devices/{installId}`                                                                                | platform, app version, FCM token, last seen                                                                                    | owner; functions                            | owner                                              | 6     |
| `users/{uid}/notifications/{id}`                                                                                 | in-app inbox items                                                                                                             | functions; owner (read flag)                | owner                                              | 9     |
| `users/{uid}/addresses/{id}`                                                                                     | label, line, house, landmark, note, lat/lng, zoneId (set by trigger)                                                           | owner; trigger                              | owner; assigned rider via order snapshot only      | 7     |
| `phoneIndex/{e164}`                                                                                              | uid (uniqueness)                                                                                                               | functions                                   | none                                               | 6     |
| `pendingSignUps/{emailHash}` · `passwordResets/{tokenHash}` · `adminCodes/{emailHash}` · `authFailures/{idHash}` | hashed codes and tokens, attempts, expiresAt (TTL)                                                                             | functions                                   | none                                               | 6     |
| `adminInvites/{emailHash}` · `adminRoster/main`                                                                  | invites; main-admin list (≤ 2, ≥ 1)                                                                                            | functions                                   | main admins                                        | 6     |
| `services/{key}`                                                                                                 | `Service`: name, title, turnaroundHours, icon, sortOrder                                                                       | functions (admin)                           | public                                             | 6     |
| `catalogItems/{id}`                                                                                              | `CatalogItem`: name, category, icon, prices per service (paisa), **imagePath?**, visible, sortOrder                            | functions (admin)                           | admins (`catalog`)                                 | 6     |
| `catalog/published`                                                                                              | one read model: visible services + items + freeDeliveryFrom, `version`                                                         | functions (rebuild on change)               | public                                             | 6     |
| `settings/app` · `settings/fees` · `content/{slug}`                                                              | fees, policies, app versions (force update), FAQ/legal text                                                                    | functions (admin)                           | public (non-secret keys) / admins                  | 6–10  |
| `zones/{id}` · `zones/{id}/areas/{id}`                                                                           | name, GeoJSON polygon, bbox, active                                                                                            | functions (admin)                           | public                                             | 7     |
| `waitlist/{id}`                                                                                                  | outside-zone sign-ups                                                                                                          | functions                                   | admins                                             | 7     |
| `slots/{zoneId_yyyymmdd_HH}`                                                                                     | capacity, booked, held                                                                                                         | functions (transactions)                    | public (capacity only)                             | 7     |
| `slotHolds/{id}`                                                                                                 | uid, slot, expiresAt (TTL + Cloud Task release)                                                                                | functions                                   | none                                               | 7     |
| `baskets/{uid}`                                                                                                  | lines, care choices, promo code, last server quote (prices are recomputed at checkout)                                         | functions                                   | owner                                              | 7     |
| `customPieces/{id}`                                                                                              | `CreateCustomPiece` + photos, status QUOTE_PENDING → QUOTED → ACCEPTED/DECLINED, quote (paisa)                                 | functions                                   | owner; admins (`catalog`)                          | 7     |
| `orders/{orderId}`                                                                                               | number, customerId, status, items, totals, slot, address snapshot, payment summary, riderIds, vendorId, deliveryCodeHash, care | functions only                              | owner; admins (`orders`)                           | 7     |
| `orders/{id}/events/{id}`                                                                                        | every transition: from, to, actor, time, location?, reason                                                                     | functions                                   | owner; admins                                      | 7     |
| `orders/{id}/riderView/current` · `orders/{id}/vendorView/current`                                               | limited fields for the assigned rider / laundry (first name, masked contact, counts)                                           | functions                                   | assigned rider / vendor staff                      | 9     |
| `orders/{id}/messages/{id}`                                                                                      | chat (text, image path), sender role, read state                                                                               | participants (validated) + trigger          | participants; admins (`orders`)                    | 9     |
| `orders/{id}/proofs/{id}`                                                                                        | bag tag, counts, photo paths, delivery-code check, COD amount                                                                  | functions                                   | owner (summary); admins                            | 9     |
| `counters/orderNumber`                                                                                           | next DH number                                                                                                                 | functions (transaction)                     | none                                               | 7     |
| `promos/{code}` · `promoRedemptions/{code_uid}` · `referrals/{uid}`                                              | rules, limits, usage; redemptions; referral links                                                                              | functions                                   | admins; owner (own)                                | 7     |
| `idempotency/{scope_key}`                                                                                        | request hash, result, expiresAt (TTL 24 h)                                                                                     | functions                                   | none                                               | 7     |
| `payments/{id}` · `refunds/{id}` · `webhookEvents/{evt}`                                                         | Safepay tracker, amount, state, method; refunds; webhook dedupe                                                                | functions                                   | owner (own summary); admins (`finance`)            | 8     |
| `ledger/{entryId}` · `accounts/{key}` · `wallets/{uid}`                                                          | double-entry lines; account balances; wallet balance                                                                           | functions                                   | owner (own wallet + own lines); admins (`finance`) | 8     |
| `clubPlans/{id}` · `memberships/{uid}`                                                                           | plans (admin prices); membership period, status                                                                                | functions                                   | public / owner                                     | 8     |
| `payouts/{id}` · `cashDeposits/{id}` · `statements/{id}`                                                         | rider and partner payouts, deposits, weekly statements                                                                         | functions                                   | owner (own); admins (`finance`)                    | 8     |
| `reconciliation/{date}`                                                                                          | daily Safepay vs ledger result                                                                                                 | functions                                   | admins (`finance`)                                 | 8     |
| `riders/{uid}`                                                                                                   | application status, vehicle, zone, **cnicEncrypted**, cnicLast4, **payoutEncrypted**, KYC file paths, decline reason           | functions                                   | owner (masked fields); admins (`riders`)           | 9     |
| `cnicIndex/{hmac}`                                                                                               | uid (CNIC uniqueness without storing the number in clear)                                                                      | functions                                   | none                                               | 9     |
| `vendors/{id}` · `vendors/{id}/staff/{uid}`                                                                      | shop, capacity, rates, payout (encrypted), staff                                                                               | functions                                   | vendor staff (own); admins (`partners`)            | 9     |
| `tasks/{id}`                                                                                                     | rider task: type, orderId, riderId, status, sequence                                                                           | functions                                   | assigned rider; admins                             | 9     |
| `tickets/{id}` · `ratings/{orderId}`                                                                             | claims and support; ratings and tips                                                                                           | functions                                   | owner; admins                                      | 9     |
| `auditLogs/{id}`                                                                                                 | actor, action, target, before, after, ipHash, time (no updates or deletes)                                                     | functions only                              | main admins; admins with `audit`                   | 6–10  |
| `rateLimits/{key}`                                                                                               | counters with expiresAt (TTL)                                                                                                  | functions                                   | none                                               | 6     |
| `stats/{scope}`                                                                                                  | dashboard aggregates (daily, by zone, by service)                                                                              | functions (triggers, scheduled)             | admins                                             | 10    |

**TTL policies** (Firestore deletes expired documents at no charge beyond the delete count): `pendingSignUps`, `passwordResets`, `adminCodes`, `authFailures`, `slotHolds`, `idempotency`, `rateLimits`, and rider location history (if kept, see §2).

## 2. Realtime Database (`asia-southeast1`)

| Path                                       | Holds                                                | Rules                                                                                    |
| ------------------------------------------ | ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `/riderLocations/{riderUid}`               | `{lat, lng, heading, speed, ts}` (latest only)       | write: that rider, active, online, `ts` ≥ previous + 10 s; read: admins, tracking grants |
| `/trackingAccess/{riderUid}/{customerUid}` | `true` while an order is between pickup and delivery | functions only                                                                           |
| `/presence/{uid}`                          | online flag + last seen (`onDisconnect`)             | write: owner; read: admins, chat participants                                            |
| `/typing/{orderId}/{uid}`                  | typing flag                                          | write: participant; read: participants                                                   |

Location history for disputes is not stored by default. If the owner wants it, a function samples one point a minute into `orders/{id}/track` and deletes it 30 days after delivery (decision in Phase 9).

## 3. Cloud Storage paths

| Path                                     | Access                                                                        | Notes                                                                                                              |
| ---------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `public/catalog/items/{itemId}/{w}.webp` | public read; write only by functions                                          | resized widths 160/320/640; long cache headers                                                                     |
| `uploads/{uid}/{uploadId}`               | owner write (image types, ≤ 8 MB); no read                                    | raw uploads; a function checks magic bytes, re-encodes, strips EXIF/GPS, moves the result and deletes the raw file |
| `custom-pieces/{pieceId}/{n}.webp`       | owner + admins (`catalog`) read                                               | max 6 photos                                                                                                       |
| `kyc/{riderUid}/{doc}.webp`              | **no client read**; admins get 5-minute signed URLs from a function (audited) | selfie, CNIC front/back, licence; deleted on the retention schedule                                                |
| `proofs/{orderId}/{n}.webp`              | order owner + admins read                                                     | bag and door photos                                                                                                |
| `chat/{orderId}/{msgId}.webp`            | participants read                                                             | image messages                                                                                                     |
| `admin-uploads/{adminUid}/{uploadId}`    | admin (`catalog`) write                                                       | raw catalogue images before processing                                                                             |

## 4. Catalogue seed and image preservation

What exists today, checked on 2026-12-21:

- **Services:** 3 in `packages/mocks/src/db/seed.ts`.

  | Key          | Name         | Title         | Turnaround | Icon   |
  | ------------ | ------------ | ------------- | ---------- | ------ |
  | laundry      | Laundry      | Wash & Fold   | 48 h       | wash   |
  | dry_cleaning | Dry Cleaning | Dry Cleaning  | 72 h       | hanger |
  | ironing      | Ironing      | Steam Ironing | 24 h       | iron   |

- **Categories:** `men`, `women`, `household` (`ItemCategory` enum).
- **Items:** 13, each with name, category, icon and per-service prices. Men: shirt, trousers, kurta, shalwar kameez, suit (2 pc). Women: lawn suit (3 pc), kameez, dupatta, abaya. Household: bedsheet, duvet cover, curtain panel, towel. A price of 0 in the seed means "not offered".
- **Fees:** free delivery from Rs 1,000, delivery Rs 150, express Rs 150, custom-piece price ranges. Referral: the mock has both a Rs 120 credit row (`REFERRAL_CREDIT`) and give Rs 200 / get Rs 200 (`REFERRAL`, matching §5.5); the owner confirms the figures in Phase 7.
- **Item descriptions:** the contract has no description field. The descriptive text that exists is the service `title` ("Wash & Fold", "Dry Cleaning", "Steam Ironing"), and it is preserved.
- **Images:** **there are no catalogue or category image files.**
  - Every service and item shows a vector icon from the Dhulai icon set (`icon` field, drawn by `packages/ui` / `ui-web`).
  - The only bitmap files in the repo are app icons, splash screens and the web's apple-icon and Open Graph image. They are not catalogue images.
  - There is nothing to upload to Storage today, and no URL can break.

Seed plan (Phase 6):

1. `scripts/seed/catalog.ts` **imports** the existing exports `SERVICES`, `ITEMS`, `FREE_DELIVERY_FROM`, `DELIVERY_FEE`, `EXPRESS_FEE`, `EXPRESS_HOURS` and `CUSTOM_RANGES` from `@dhulai/mocks`. It does not copy them. The mock files stay unchanged and remain the single source for the seed.
2. `ITEMS` are already in paisa, with services that are not offered left out. The script writes `services/*`, `catalogItems/*`, `settings/fees` and `catalog/published`.
   - Each item's `icon` is kept.
   - `imagePath` is `null`.
   - Item IDs are the existing mock IDs, so saved baskets and test fixtures keep working.
3. **Verification test** (`scripts/seed/catalog.test.ts`, run against the emulator):
   - reads the published catalogue back
   - checks it equals the mock catalogue: the same 3 services (Laundry, Dry Cleaning, Ironing) with the same names, titles, icons, turnaround times and order; the same 3 categories; the same 13 items; the same names, icons and every price
   - checks every `icon` exists in the icon set
   - checks every non-null `imagePath` exists in Storage
   - Phase 6 is not done until it passes on the emulator and on staging.
4. **New images uploaded by admins** (Catalog → Add / edit item, Phase 7):
   - The admin picks a photo. It uploads to `admin-uploads/…`.
   - `catalog-processImage` checks and re-encodes it to WebP at 3 widths, writes `public/catalog/items/{id}/…` and sets `imagePath` on the item.
   - The published catalogue rebuilds.
   - The apps show the photo when `imagePath` is set and the icon otherwise. This matches §5.3 "icon or photo". Removing a photo falls back to the icon.
   - The existing `photoUploadId` field in the admin contract carries the upload ID.

## 5. Indexes

Composite indexes live in `firebase/firestore.indexes.json` and are added with each query in the phase that needs it, for example:

- `orders` by `customerId` + `createdAt desc`
- `orders` by `status` + `slot.start`
- `tasks` by `riderId` + `status` + `sequence`
- `ledger` by `account` + `createdAt`

No query may run without a `limit()`.
