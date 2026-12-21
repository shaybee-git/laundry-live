import { accountHandlers } from './account';
import { adminHandlers } from './admin';
import { adminCatalogHandlers } from './admin-catalog';
import { adminOpsHandlers } from './admin-ops';
import { adminUserHandlers } from './admin-users';
import { adminWebHandlers } from './admin-web';
import { authHandlers } from './auth';
import { basketHandlers } from './basket';
import { catalogHandlers } from './catalog';
import { checkoutHandlers } from './checkout';
import { orderHandlers } from './orders';
import { partnerHandlers } from './partner';
import { riderHandlers } from './rider';
import { vendorHandlers } from './vendor';

/** Every /v1 handler the three apps need. */
export const handlers = [
  ...authHandlers,
  ...catalogHandlers,
  ...basketHandlers,
  ...checkoutHandlers,
  ...orderHandlers,
  ...accountHandlers,
  ...partnerHandlers,
  ...riderHandlers,
  ...vendorHandlers,
  ...adminHandlers,
  ...adminOpsHandlers,
  ...adminCatalogHandlers,
  ...adminWebHandlers,
  ...adminUserHandlers,
];
