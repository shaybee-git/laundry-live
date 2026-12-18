import { API_ROUTES, Catalog, FaqList, PriceRange, ServiceKey } from '@dhulai/contracts';
import { http } from 'msw';
import { z } from 'zod';
import { CUSTOM_RANGES, FAQS, FREE_DELIVERY_FROM, ITEMS, SERVICES } from '../db/seed';
import { mockUrl, guard, readQuery, respond } from '../lib/http';

/** Public: guests can browse the catalogue and help pages. */
export const catalogHandlers = [
  http.get(mockUrl(API_ROUTES.catalog), () =>
    respond(Catalog, {
      services: [...SERVICES],
      items: [...ITEMS],
      freeDeliveryFrom: FREE_DELIVERY_FROM,
    }),
  ),
  http.get(
    mockUrl(API_ROUTES.customPieceRange),
    guard(({ request }) => {
      const { service } = readQuery(request, z.strictObject({ service: ServiceKey }));
      return respond(PriceRange, CUSTOM_RANGES[service]);
    }),
  ),
  http.get(mockUrl(API_ROUTES.faqs), () => respond(FaqList, { items: [...FAQS] })),
];
