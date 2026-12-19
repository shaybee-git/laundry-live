import {
  API_ROUTES,
  CreateRiderApplication,
  CreateUpload,
  OtpRequested,
  PartnerMe,
  PartnerRequestOtp,
  PartnerSession,
  PartnerVerifyOtp,
  SetShift,
  UploadTicket,
  type UploadKind,
} from '@dhulai/contracts';
import { http } from 'msw';
import { riderView, vendorView } from '../db/partner-views';
import { MOCK_OTP } from '../db/seed';
import { db } from '../db/store';
import { newId } from '../lib/ids';
import { apiError, guard, MockHttpError, mockUrl, readBody, respond } from '../lib/http';
import { requireAdmin, requirePartner } from '../lib/roles';

const RESEND_SECONDS = 60;
const MAX_ATTEMPTS = 5;

function ownedUpload(id: string, ownerId: string, kind: UploadKind): void {
  const upload = db.ops.uploads.get(id);
  if (!upload || upload.ownerId !== ownerId || upload.kind !== kind) {
    throw new MockHttpError(apiError('VALIDATION_FAILED', `Upload the ${kind} photo again.`));
  }
}

/** Partners upload KYC and bag photos; admins upload catalogue photos. */
function uploaderOf(request: Request): string {
  if (request.headers.get('authorization')?.startsWith('Bearer mock-admin.')) {
    return requireAdmin(request, 'catalog').id;
  }
  const caller = requirePartner(request);
  return caller.role === 'rider' ? caller.rider.id : caller.vendor.id;
}

/** Partner sign-in and rider registration; server-side OTP as for customers. */
export const partnerHandlers = [
  http.post(
    mockUrl(API_ROUTES.partnerRequestOtp),
    guard(async ({ request }) => {
      const { phone, role, purpose } = await readBody(request, PartnerRequestOtp);
      const rider = db.ops.riders.find((candidate) => candidate.phone === phone);
      const vendor = db.ops.vendors.find((candidate) => candidate.phone === phone);
      if (purpose === 'register') {
        if (role !== 'rider')
          return apiError('FORBIDDEN', 'Laundry partners are invited by Dhulai.');
        if (rider && rider.status !== 'NONE')
          return apiError('CONFLICT', 'This number already has a rider account. Sign in instead.');
      } else if (role === 'rider' && !rider) {
        return apiError('NOT_FOUND', 'No rider account uses this number. Register with CNIC.');
      } else if (role === 'vendor' && !vendor) {
        return apiError('FORBIDDEN', 'Laundry partners are invited by Dhulai.');
      }
      const now = Date.now();
      const last = db.ops.partnerOtp;
      if (last?.phone === phone && now - last.sentAt < RESEND_SECONDS * 1000) {
        return apiError('RATE_LIMITED', 'Wait before asking for another code.');
      }
      db.ops.partnerOtp = { phone, role, purpose, attempts: 0, sentAt: now };
      return respond(OtpRequested, {
        length: MOCK_OTP.length,
        resendInSeconds: RESEND_SECONDS,
        expiresInSeconds: 300,
      });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.partnerVerifyOtp),
    guard(async ({ request }) => {
      const { phone, role, purpose, code } = await readBody(request, PartnerVerifyOtp);
      const otp = db.ops.partnerOtp;
      if (!otp || otp.phone !== phone || otp.role !== role || otp.purpose !== purpose)
        return apiError('OTP_EXPIRED', 'Ask for a new code.');
      if (Date.now() - otp.sentAt > 5 * 60 * 1000)
        return apiError('OTP_EXPIRED', 'This code has expired.');
      otp.attempts += 1;
      if (otp.attempts > MAX_ATTEMPTS)
        return apiError('RATE_LIMITED', 'Too many attempts. Ask for a new code.');
      if (code !== MOCK_OTP) return apiError('OTP_INVALID', 'That code is not right.');
      db.ops.partnerOtp = null;

      if (role === 'vendor') {
        const vendor = db.ops.vendors.find((candidate) => candidate.phone === phone);
        if (!vendor) return apiError('FORBIDDEN', 'Laundry partners are invited by Dhulai.');
        return respond(PartnerSession, { partnerId: vendor.id, role, needsApplication: false });
      }
      let rider = db.ops.riders.find((candidate) => candidate.phone === phone);
      if (!rider) {
        if (purpose !== 'register')
          return apiError('NOT_FOUND', 'No rider account uses this number.');
        rider = {
          ...structuredClone(db.ops.riders[0]!),
          id: newId(),
          phone,
          name: '',
          zone: null,
          status: 'NONE',
          riderCode: null,
          submittedAt: null,
          faceMatchPercent: null,
          decidedBy: null,
          reason: null,
          cnic: null,
          vehicle: null,
          payout: null,
          documents: { selfie: false, cnicFront: false, cnicBack: false, licence: false },
          online: false,
          rating: null,
          trips: 0,
          cashHeld: 0,
          cashDeposited: 0,
          doneToday: 0,
          earningsToday: 0,
          weekBefore: [],
          tips: 0,
          peakBonus: 0,
          atFacility: false,
        };
        db.ops.riders.push(rider);
      }
      return respond(PartnerSession, {
        partnerId: rider.id,
        role,
        needsApplication: rider.status === 'NONE',
      });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.partnerMe),
    guard(({ request }) => {
      const caller = requirePartner(request);
      return respond(
        PartnerMe,
        caller.role === 'rider' ? riderView(caller.rider) : vendorView(caller.vendor),
      );
    }),
  ),

  http.put(
    mockUrl(API_ROUTES.partnerShift),
    guard(async ({ request }) => {
      const caller = requirePartner(request);
      if (caller.role !== 'rider') return apiError('FORBIDDEN', 'Riders only.');
      if (caller.rider.status !== 'APPROVED')
        return apiError('FORBIDDEN', 'Your rider account is not active.');
      caller.rider.online = (await readBody(request, SetShift)).online;
      return respond(PartnerMe, riderView(caller.rider));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.uploads),
    guard(async ({ request }) => {
      const ownerId = uploaderOf(request);
      const { kind } = await readBody(request, CreateUpload);
      const uploadId = newId();
      db.ops.uploads.set(uploadId, { ownerId, kind });
      return respond(
        UploadTicket,
        {
          uploadId,
          uploadUrl: mockUrl(`/uploads/${uploadId}`),
          expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
        },
        201,
      );
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderApplications),
    guard(async ({ request }) => {
      const caller = requirePartner(request);
      if (caller.role !== 'rider') return apiError('FORBIDDEN', 'Riders only.');
      const rider = caller.rider;
      if (rider.status !== 'NONE' && rider.status !== 'DECLINED')
        return apiError('CONFLICT', 'Your application is already in.');
      const body = await readBody(request, CreateRiderApplication);
      ownedUpload(body.selfieUploadId, rider.id, 'selfie');
      ownedUpload(body.cnicFrontUploadId, rider.id, 'cnic_front');
      ownedUpload(body.cnicBackUploadId, rider.id, 'cnic_back');
      if (body.licenceUploadId) ownedUpload(body.licenceUploadId, rider.id, 'licence');
      const duplicate = db.ops.riders.find(
        (other) => other.id !== rider.id && other.cnic === body.cnicNumber,
      );
      if (duplicate) return apiError('CONFLICT', 'This CNIC is already registered.');
      Object.assign(rider, {
        name: body.fullName,
        zone: body.zone,
        status: 'PENDING',
        submittedAt: new Date().toISOString(),
        // The face match runs on the server (Phase 8); the mock scores every selfie the same.
        faceMatchPercent: 98,
        decidedBy: null,
        reason: null,
        cnic: body.cnicNumber,
        vehicle: `Motorbike · ${body.bikeRegistration.toUpperCase()}`,
        payout: body.payout,
        documents: {
          selfie: true,
          cnicFront: true,
          cnicBack: true,
          licence: body.licenceUploadId !== null,
        },
      });
      return respond(PartnerMe, riderView(rider), 201);
    }),
  ),
];
