# @dhulai/utils

Shared helpers for Pakistan.

| Module     | Functions                                                                                                                                           |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `money.ts` | integer paisa: `rupeesToPaisa`, `paisaToRupees`, `sumPaisa`, `percentOfPaisa`, `formatPKR` ("Rs 1,250"), `formatPKRCompact` ("Rs 186k", "Rs 1.23M") |
| `phone.ts` | `normalizePkMobile` (→ `+923001234567`), `isValidPkMobile`, `formatPkMobile` ("0300 123 4567" / "+92 300 123 4567")                                 |
| `cnic.ts`  | `normalizeCnic` (→ `35202-1234567-1`), `isValidCnic`, `maskCnic` ("35202-*****67-1")                                                                |
| `dates.ts` | Asia/Karachi: `karachiParts`, `formatKarachiDate` ("Sat 12 Dec"), `formatKarachiTime` ("8 pm", "2:14 pm"), `karachiDayKey`, `startOfKarachiDay`     |

Formats follow the prototype. Scripts: `pnpm test` · `pnpm typecheck` · `pnpm lint`.
