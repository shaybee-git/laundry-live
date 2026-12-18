import type { Formats } from 'use-intl';

/**
 * Named formats shared by use-intl and next-intl, so `format.number(n, 'count')`
 * looks the same in every app. Money is formatted by `@dhulai/utils`
 * (`formatPkr`), which works in integer paisa; these formats never see money.
 */
export const FORMATS = {
  number: {
    count: { maximumFractionDigits: 0 },
    percent: { style: 'percent', maximumFractionDigits: 0 },
  },
  dateTime: {
    short: { day: 'numeric', month: 'short' },
    time: { hour: 'numeric', minute: '2-digit' },
  },
} as const satisfies Formats;
