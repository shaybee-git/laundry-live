# @dhulai/i18n

English and Urdu strings for all Dhulai apps, and the locale settings that go with them.

- `MESSAGES.en` / `MESSAGES.ur`: ICU messages. `en.ts` defines the keys; `ur.ts` must match it (the type checker and `messages.test.ts` both enforce this).
- `LOCALES`, `DEFAULT_LOCALE`, `isLocale`, `matchLocale(deviceLocales)`.
- `directionOf(locale)`: `'rtl'` for Urdu. Components mirror their layout from this.
- `TIME_ZONE` (`Asia/Karachi`) and `FORMATS` (named number and date formats).

Mobile apps read the messages with **use-intl** (`IntlProvider`, `useTranslations`); the website uses **next-intl**, which shares the same engine and message format. Money is not formatted here: use `formatPkr` from `@dhulai/utils`, which works in integer paisa.

Urdu strings are drafts until a native reviewer signs them off (see `docs/DECISIONS.md`).

## Scripts

| Script           | What it does                                                    |
| ---------------- | --------------------------------------------------------------- |
| `pnpm test`      | key parity, ICU argument parity, plural output, locale matching |
| `pnpm typecheck` | `tsc -b`                                                        |
| `pnpm lint`      | ESLint                                                          |

## Folder map

```
src/
├─ messages/en.ts   source of keys
├─ messages/ur.ts   Urdu (satisfies the English shape)
├─ locales.ts       locales, direction, matching
├─ formats.ts       named formats
└─ index.ts         public API
```
