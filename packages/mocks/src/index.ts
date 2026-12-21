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
/**
 * Sign-up codes and reset links the mock email "sends", and the seeded
 * accounts' password. Dev builds read the last email so testers need no mailbox.
 */
export { MOCK_EMAIL_CODE, MOCK_PASSWORD } from './db/auth-seed';
export { mockLastEmail } from './lib/accounts';
