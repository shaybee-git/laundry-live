import { z } from 'zod';

export const ActorRole = z.enum(['CUSTOMER', 'RIDER', 'LAUNDRY_PARTNER', 'ADMIN', 'SYSTEM']);
export type ActorRole = z.infer<typeof ActorRole>;

export const GeoPoint = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
export type GeoPoint = z.infer<typeof GeoPoint>;

/**
 * Every transition records actor, time, location (if rider) and reason (§5.6).
 * `from`/`to` are typed by the machine that uses this record.
 */
export function transitionRecordSchema<S extends z.ZodType<string>>(status: S) {
  return z.strictObject({
    from: status,
    to: status,
    actorId: z.string().min(1).max(64),
    actorRole: ActorRole,
    at: z.iso.datetime({ offset: true }),
    location: GeoPoint.optional(),
    reason: z.string().max(500).optional(),
  });
}
