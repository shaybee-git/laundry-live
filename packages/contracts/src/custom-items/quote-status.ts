import { z } from 'zod';

/** Custom item quote: QUOTE_PENDING → QUOTED → ACCEPTED | DECLINED (§5.6). */
export const QuoteStatus = z.enum(['QUOTE_PENDING', 'QUOTED', 'ACCEPTED', 'DECLINED']);
export type QuoteStatus = z.infer<typeof QuoteStatus>;

export const QUOTE_TRANSITIONS: Readonly<Record<QuoteStatus, readonly QuoteStatus[]>> = {
  QUOTE_PENDING: ['QUOTED'],
  QUOTED: ['ACCEPTED', 'DECLINED'],
  ACCEPTED: [],
  DECLINED: [],
};

export const canTransitionQuote = (from: QuoteStatus, to: QuoteStatus): boolean =>
  QUOTE_TRANSITIONS[from].includes(to);
