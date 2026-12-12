# @dhulai/tokens

Design tokens from master prompt §4 and the prototype's "Blue glass v3" theme: colours (brand, status, light and dark semantic themes), type scale, native font faces, radius, spacing, shadows, glass and motion.

## Use

```ts
import { THEMES, TYPE_SCALE, RADIUS, MOTION } from '@dhulai/tokens';
```

- **Mobile:** `@dhulai/config/tailwind/native-preset` turns the tokens into NativeWind classes (`bg-field`, `text-ink`, `rounded-card`, `font-display-bold text-title`). The root layout sets the theme's `--dh-*` variables with NativeWind `vars()`.
- **Web:** `css/theme.css` (exported as `@dhulai/tokens/theme.css`) defines the variables for `:root` / `.dark` and the Tailwind 4 `@theme`.

## Scripts

| Script                                       |                                                                               |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm generate`                              | Regenerate `css/theme.css` after changing tokens (a test fails if you forget) |
| `pnpm test` / `pnpm typecheck` / `pnpm lint` |                                                                               |

## Files

`src/colors.ts` · `themes.ts` · `typography.ts` · `native-fonts.ts` · `shape.ts` · `effects.ts` · `motion.ts` · `css.ts` (CSS builder) · `scripts/generate-css.ts`
