# Security notes

This file records security problems inherited from the legacy app (archived at tag `legacy-skoon-v1`, commit `e3e79f3`) and what the owner must do about them. **No secret values are written here or anywhere else in this repo.**

## 1. Secrets that are public in git history (owner action required)

The legacy files were removed from the working tree in Phase 1, but they remain in git history and in the `legacy-skoon-v1` tag. Anyone who can read the repository can read them. Treat every item below as **compromised**.

| #   | What                                                                                                     | Where (in commit `e3e79f3`)                                                             | Owner action                                                                                                                                                                                                                                              |
| --- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Google Maps Android API key                                                                              | `android/app/src/main/AndroidManifest.xml` (`com.google.android.geo.API_KEY` meta-data) | In Google Cloud Console, **delete or rotate** the key. Create new keys per app and environment, restricted by package name + SHA-1 (Android), bundle ID (iOS) and HTTP referrer (web).                                                                    |
| 2   | The same Google key, compiled into the JS bundle                                                         | `android/app/src/main/assets/index.android.bundle`                                      | Covered by #1. A third key-like match in the same bundle was flagged by gitleaks; it looks like minified code, but check it when rotating.                                                                                                                |
| 3   | Android upload-keystore passwords (`MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_PASSWORD`) and alias | `android/gradle.properties`                                                             | If the matching keystore still exists and was ever used to sign a Play release, treat it as compromised: **reset the upload key** through Play Console → App integrity (Play App Signing). If it was never used, destroy it. Never reuse these passwords. |

Notes:

- Rewriting git history (e.g. `git filter-repo`) does not make leaked secrets safe again, because clones, forks and caches may still have them. Rotation is the fix. History rewriting is optional, needs the owner's approval and a force-push, and is not planned.
- CI scans the checked-out files for secrets with gitleaks on every push and pull request (`.github/workflows/ci.yml`). It does not scan history, because the items above would always fail it.

## 2. Insecure designs in the legacy app (not repeated in the rebuild)

| Legacy problem                                           | Rule in the rebuild (master prompt §0.2)                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API called over plain HTTP; cleartext traffic allowed    | HTTPS only. `EXPO_PUBLIC_API_URL`, `SITE_URL` and `NEXT_PUBLIC_API_URL` are rejected at start-up unless they use `https://` outside development. No cleartext in release builds.                                                                                                                            |
| OTP returned to the app / checked on the client          | No SMS OTP at all. Email sign-up codes, admin codes and reset tokens are generated, hashed and checked only in Cloud Functions; never returned or logged. Rate limits and lockout. (Phase 6)                                                                                                                |
| Order and user IDs guessable; no ownership checks (IDOR) | Firebase uids and UUIDv7 IDs, default-deny Security Rules and function guards, role + ownership checks everywhere, automated IDOR suite on the Emulator Suite. (Phase 6)                                                                                                                                    |
| Keys and passwords committed to git                      | `.gitignore` blocks `.env*`, keystores, service-account JSON and certificates; gitleaks in CI; server secrets (Safepay, email, encryption keys) only in Google Cloud Secret Manager, build values in EAS / App Hosting env; CI deploys with Workload Identity Federation, so no service-account key exists. |

## 3. Rules for everyone working in this repo

- Never commit `.env` files, keystores (`*.jks`, `*.keystore`), `google-services.json`, `GoogleService-Info.plist`, service-account JSON, `.p8`/`.p12` files or API keys. Use `.env.example` to document variables without values.
- Never print secret values in logs, docs, issues or chat.
- One key per environment (development, staging, production), each restricted to its app or domain.
- Firebase app config (`apiKey`, `appId`, project ID) is public by design and may appear in app builds; it is protected by Security Rules and App Check, and its Google API key is restricted by app, domain and API. `google-services.json` and `GoogleService-Info.plist` are still kept out of git and injected at build time from EAS secrets.
