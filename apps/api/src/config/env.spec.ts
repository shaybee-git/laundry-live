import { loadEnv } from './env.js';

describe('loadEnv', () => {
  it('applies development defaults', () => {
    expect(loadEnv({})).toEqual({
      APP_ENV: 'development',
      NODE_ENV: 'development',
      HOST: '0.0.0.0',
      PORT: 4000,
    });
  });

  it('rejects invalid values with a readable message', () => {
    expect(() => loadEnv({ PORT: 'eighty' })).toThrow(/Invalid API environment/);
    expect(() => loadEnv({ APP_ENV: 'prod' })).toThrow(/APP_ENV/);
  });
});
