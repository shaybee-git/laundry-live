import { DEFAULT_LOCALE, FORMATS, MESSAGES, TIME_ZONE } from '@dhulai/i18n';
import { getRequestConfig } from 'next-intl/server';

// English only while Urdu is on hold. The Urdu strings stay in @dhulai/i18n;
// the Account screen's language switch will pick the locale once it ships.
export default getRequestConfig(() => ({
  locale: DEFAULT_LOCALE,
  messages: MESSAGES[DEFAULT_LOCALE],
  formats: FORMATS,
  timeZone: TIME_ZONE,
}));
