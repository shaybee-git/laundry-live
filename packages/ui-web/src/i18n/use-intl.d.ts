import type { Locale, Messages } from '@dhulai/i18n';

// Types every `t('…')` call in the kit against the English message keys.
declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
