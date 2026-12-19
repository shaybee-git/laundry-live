import { API_ROUTES, Catalog, FaqList, PriceRange, ServiceKey } from '@dhulai/contracts';
import { http } from 'msw';
import { z } from 'zod';
import { CUSTOM_RANGES, FAQS, FREE_DELIVERY_FROM, SERVICES } from '../db/seed';
import { db } from '../db/store';
import { mockUrl, guard, readQuery, respond } from '../lib/http';

/** Public: guests can browse the catalogue and help pages. */
export const catalogHandlers = [
  http.get(mockUrl(API_ROUTES.catalog), () =>
    respond(Catalog, {
      services: [...SERVICES],
      // Hidden items stay in old orders but leave the catalogue.
      items: db.items
        .filter((item) => item.visible)
        .map(({ id, name, category, icon, prices }) => ({ id, name, category, icon, prices })),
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
