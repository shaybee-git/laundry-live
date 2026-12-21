import {
  API_ROUTES,
  Address,
  type GeoPoint,
  PaymentMethod,
  PlaceLookup,
  PlaceSuggestion,
  SaveAddress,
  SaveCardToken,
  SlotCalendar,
} from '@dhulai/contracts';
import { http } from 'msw';
import { z } from 'zod';
import { slotCalendar } from '../db/pricing';
import { PLACES } from '../db/seed';
import { db } from '../db/store';
import { newId } from '../lib/ids';
import {
  apiError,
  guard,
  mockUrl,
  readBody,
  readQuery,
  requireSession,
  respond,
} from '../lib/http';

const distance = (a: GeoPoint, b: GeoPoint) => Math.hypot(a.lat - b.lat, a.lng - b.lng);

function nearestPlace(point: GeoPoint) {
  return PLACES.reduce((best, place) =>
    distance(point, place) < distance(point, best) ? place : best,
  );
}

const Coordinates = z.strictObject({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

export const checkoutHandlers = [
  http.get(mockUrl(API_ROUTES.slots), () => respond(SlotCalendar, slotCalendar())),

  http.get(
    mockUrl(API_ROUTES.addresses),
    guard(({ request }) => {
      requireSession(request);
      return respond(z.array(Address), db.addresses);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.addresses),
    guard(async ({ request }) => {
      requireSession(request);
      const input = await readBody(request, SaveAddress);
      const place = nearestPlace(input.location);
      if (!place.zone) return apiError('ZONE_NOT_SERVED', 'We don’t serve this area yet.');
      const address: Address = {
        id: newId(),
        kind: input.kind,
        label: input.label,
        street: place.title,
        area: place.area,
        city: 'Lahore',
        postcode: place.postcode,
        house: input.house,
        riderNote: input.riderNote,
        location: input.location,
      };
      db.addresses.push(address);
      return respond(Address, address, 201);
    }),
  ),

  // Stands in for reverse geocoding plus the zone check (Google Maps arrives in Phase 8).
  http.get(
    mockUrl(API_ROUTES.placeLookup),
    guard(({ request }) => {
      const point = readQuery(request, Coordinates);
      const place = nearestPlace(point);
      return respond(PlaceLookup, {
        street: place.title,
        area: place.area,
        city: 'Lahore',
        postcode: place.postcode,
        served: place.zone !== null,
        zone: place.zone,
      });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.placeSearch),
    guard(({ request }) => {
      const { q } = readQuery(request, z.strictObject({ q: z.string().trim().min(2).max(80) }));
      const needle = q.toLowerCase();
      const matches = PLACES.filter(
        (place) =>
          place.title.toLowerCase().includes(needle) || place.area.toLowerCase().includes(needle),
      ).slice(0, 6);
      return respond(
        z.array(PlaceSuggestion),
        matches.map((place) => ({
          id: newId(),
          title: place.title,
          subtitle: `${place.area}, Lahore`,
          location: { lat: place.lat, lng: place.lng },
        })),
      );
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.paymentMethods),
    guard(({ request }) => {
      requireSession(request);
      return respond(z.array(PaymentMethod), [...db.paymentMethods]);
    }),
  ),

  // The gateway SDK tokenises the card; only the token reaches the API.
  http.post(
    mockUrl(API_ROUTES.cards),
    guard(async ({ request }) => {
      requireSession(request);
      await readBody(request, SaveCardToken);
      const card: PaymentMethod = {
        id: newId(),
        kind: 'card',
        label: 'Visa •••• 9010',
        detail: 'Saved · expires 08/29',
        brand: 'VISA',
        needsLinking: false,
      };
      db.paymentMethods = [card, ...db.paymentMethods];
      return respond(PaymentMethod, card, 201);
    }),
  ),
];
