import { accountHandlers } from './account';
import { authHandlers } from './auth';
import { basketHandlers } from './basket';
import { catalogHandlers } from './catalog';
import { checkoutHandlers } from './checkout';
import { orderHandlers } from './orders';

/** Every /v1 handler the customer app needs. */
export const handlers = [
  ...authHandlers,
  ...catalogHandlers,
  ...basketHandlers,
  ...checkoutHandlers,
  ...orderHandlers,
  ...accountHandlers,
];
