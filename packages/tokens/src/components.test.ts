import { describe, expect, it } from 'vitest';
import { COMPONENT_TOKENS, COMPONENT_TOKEN_KEYS, componentCssVariables } from './components';

describe('component tokens', () => {
  it.each(['light', 'dark'] as const)('%s defines every key and nothing else', (theme) => {
    expect(Object.keys(COMPONENT_TOKENS[theme]).sort()).toEqual([...COMPONENT_TOKEN_KEYS].sort());
  });

  it('turns keys into --dh-c-* variables', () => {
    expect(componentCssVariables('dark')['--dh-c-tab-bar-fill']).toBe('rgba(15,26,61,0.55)');
  });
});
