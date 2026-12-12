# @dhulai/config

Shared tooling config.

| Export                                              | Use                                                                                                                                                              |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@dhulai/config/tsconfig/base.json`                 | strict base for every workspace                                                                                                                                  |
| `…/tsconfig/library.json`                           | shared packages (composite, project references)                                                                                                                  |
| `…/tsconfig/expo.json`                              | Expo apps, together with `expo/tsconfig.base`                                                                                                                    |
| `…/tsconfig/nextjs.json` · `…/tsconfig/nestjs.json` | web and API                                                                                                                                                      |
| `@dhulai/config/eslint`                             | `createConfig({ tsconfigRootDir, react, env, boundaries, extra })`: ESLint flat config with type-checked rules and feature boundaries (`docs/CODE_STRUCTURE.md`) |
| `@dhulai/config/prettier`                           | Prettier settings                                                                                                                                                |
| `@dhulai/config/tailwind/native-preset`             | Tailwind 3 preset for NativeWind (mobile)                                                                                                                        |
| `@dhulai/config/tailwind/web-preset.css`            | Tailwind 4 preset for the web app                                                                                                                                |

`@dhulai/tokens` is a peer dependency, used by the Tailwind presets.
