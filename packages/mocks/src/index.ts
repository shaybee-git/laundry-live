// Public API of @dhulai/mocks. Development and tests only; never in a release build.
import './runtime-shims';
export { handlers } from './handlers';
export { DEFAULT_MOCK_OPTIONS, getMockOptions, mockFetch, setMockOptions } from './mock-fetch';
export type { MockOptions } from './mock-fetch';
export { MOCK_ORIGIN, MOCK_SESSION } from './lib/http';
export { resetMockState } from './db/store';
/** The code the mock SMS "sends"; the app types it in for you, like SMS auto-fill. */
export { MOCK_OTP } from './db/seed';
