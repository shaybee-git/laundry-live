// Public API of @dhulai/mocks. Development and tests only; never in a release build.
import './runtime-shims';
export { handlers } from './handlers';
export { DEFAULT_MOCK_OPTIONS, getMockOptions, mockFetch, setMockOptions } from './mock-fetch';
export type { MockOptions } from './mock-fetch';
export { MOCK_ORIGIN, MOCK_SESSION } from './lib/http';
export { behaviour as mockBehaviour, resetMockState } from './db/store';
export { mockAdminAuthorization, mockPartnerAuthorization } from './lib/roles';
/** The code the mock admin email "sends". */
export { MOCK_ADMIN_OTP, OPS_IDS as MOCK_IDS } from './db/ops-seed';
/** The code the mock SMS "sends"; the app types it in for you, like SMS auto-fill. */
export { MOCK_OTP } from './db/seed';
