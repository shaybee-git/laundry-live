# @dhulai/ui

The mobile UI kit for the three Expo apps: glass surfaces, components, motion,
charts, icons and illustrations, matching `design/prototype/index.html`.

## Setup in an app

Wrap the app once (see `apps/*/src/providers/app-providers.tsx`):

```tsx
<GestureHandlerRootView style={{ flex: 1 }}>
  <SafeAreaProvider>
    <ThemeProvider>
      {' '}
      {/* light / dark / system, saved on the device */}
      <GlassProvider>
        {' '}
        {/* blur quality: 'auto' | 'full' | 'reduced' */}
        <GlassBackdrop /> {/* ice-blue or navy field with drifting light */}
        <LocaleProvider>
          {' '}
          {/* English or Urdu; Urdu mirrors the layout */}
          <ToastProvider>
            <FlyToBasketProvider>{children}</FlyToBasketProvider>
          </ToastProvider>
        </LocaleProvider>
      </GlassProvider>
    </ThemeProvider>
  </SafeAreaProvider>
</GestureHandlerRootView>
```

`KitScreen` shows every component with live theme and language switches; each
app mounts it at `/kit`.

## What is in it

| Folder                     | Contents                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `theme/`                   | `ThemeProvider`, `useTheme()` (`colors`, component tokens `c`, `setPreference`)                        |
| `glass/`                   | `GlassView`, `GlassBackdrop`, `GlassProvider`, blur levels                                             |
| `i18n/`                    | `LocaleProvider`, `useLocale()`; messages come from `@dhulai/i18n`                                     |
| `components/`              | Text, buttons, chips, pills, segmented control, toggle, radio, stepper, fields, OTP, cards, …          |
| `navigation/`              | `TabBar`, `BasketDock`, `LargeTitleScroll`                                                             |
| `overlays/`                | `BottomSheet`, `ToastProvider` / `useToast`, `PushBanner`                                              |
| `motion/`                  | `TIMING` presets, haptics, `PressableScale`, count-up, check draw, confetti, fly to basket, route line |
| `charts/`                  | Skia line, bar, donut, funnel, horizontal bar and gradient bar                                         |
| `icons/`, `illustrations/` | `Icon` (prototype set from `@dhulai/tokens`), brand mark, shirt, towels, CNIC card                     |
| `kit/`                     | `KitScreen`                                                                                            |

## Rules the components follow

- Colours, radii and shadows come from `@dhulai/tokens`; nothing is hard-coded
  that the tokens already name.
- Touch targets are at least 44 pt; icon-only buttons need an
  `accessibilityLabel`.
- Every animation uses `ReduceMotion.System` or checks `useReducedMotion()`.
- Layout uses logical sides (`start`/`end`), so Urdu mirrors without a restart.
  Directional icons (back, chevron, log out) flip in RTL.
- Glass: iOS blurs everything; Android (API 31+) blurs bars and sheets and
  uses a solid fill for cards, which keeps scrolling at 60 fps. Older Android
  and `quality="reduced"` use fills only.
- Strings come from `@dhulai/i18n` through `useTranslations()`. Keys are
  type-checked: a wrong key fails `pnpm typecheck`.

## Scripts

```sh
pnpm --filter @dhulai/ui typecheck
pnpm --filter @dhulai/ui lint
pnpm --filter @dhulai/ui test     # Jest + React Native Testing Library
```
