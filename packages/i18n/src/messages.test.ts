import { describe, expect, it } from 'vitest';
import { createTranslator } from 'use-intl';
import { LOCALES, MESSAGES, URDU_TRANSLATIONS, directionOf, matchLocale } from './locales';

type Tree = { readonly [key: string]: string | Tree };

/** `{ a: { b: 'x' } }` → `[['a.b', 'x']]`. */
function flatten(tree: Tree, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[`${prefix}${key}`, value]] : flatten(value, `${prefix}${key}.`),
  );
}

/** Top-level ICU argument names, e.g. `{count, plural, …} {item}` → ['count', 'item']. */
function argumentsOf(message: string): string[] {
  const names = new Set<string>();
  let depth = 0;
  for (let i = 0; i < message.length; i += 1) {
    const char = message[i];
    if (char === '{') {
      if (depth === 0) {
        const match = /^\{\s*([A-Za-z0-9_]+)/.exec(message.slice(i));
        if (match?.[1]) names.add(match[1]);
      }
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
    }
  }
  return [...names].sort();
}

describe('messages', () => {
  const english = new Map(flatten(MESSAGES.en));
  const urdu = new Map(flatten(URDU_TRANSLATIONS));

  // Urdu is on hold (O7): it may lag behind English, but never invent keys.
  it('Urdu only uses English keys', () => {
    expect([...urdu.keys()].filter((key) => !english.has(key))).toEqual([]);
  });

  it('every Urdu message keeps the English ICU arguments', () => {
    for (const [key, text] of urdu) {
      expect({ key, args: argumentsOf(text) }).toEqual({
        key,
        args: argumentsOf(english.get(key) ?? ''),
      });
    }
  });

  it('a missing Urdu key shows the English text', () => {
    expect(flatten(MESSAGES.ur).length).toBe(english.size);
  });

  it.each(LOCALES)('%s messages all compile and format', (locale) => {
    const t = createTranslator({ locale, messages: MESSAGES[locale] });
    expect(t('basket.pieces', { count: 1 })).toMatch(/1/);
    expect(t('basket.pieces', { count: 8 })).toMatch(/8/);
    expect(t('basket.quantity', { count: 2, item: 'X' })).toContain('X');
  });

  it('formats plurals in English', () => {
    const t = createTranslator({ locale: 'en', messages: MESSAGES.en });
    expect(t('basket.pieces', { count: 1 })).toBe('1 piece in basket');
    expect(t('basket.pieces', { count: 8 })).toBe('8 pieces in basket');
  });
});

describe('locales', () => {
  it('Urdu is right-to-left and English left-to-right', () => {
    expect(directionOf('ur')).toBe('rtl');
    expect(directionOf('en')).toBe('ltr');
  });

  it('matches device locale tags and falls back to English', () => {
    expect(matchLocale(['ur-PK', 'en-GB'])).toBe('ur');
    expect(matchLocale(['fr-FR', 'en_US'])).toBe('en');
    expect(matchLocale(['de'])).toBe('en');
    expect(matchLocale([])).toBe('en');
  });
});
