import {
  API_ROUTES,
  CreateRiderApplication,
  CreateUpload,
  ForgotPassword,
  PartnerMe,
  PartnerSession,
  PartnerSignIn,
  PartnerSignUp,
  ResendSignUpCode,
  ResetPassword,
  VerifySignUp,
  SetShift,
  UploadTicket,
  type UploadKind,
} from '@dhulai/contracts';
import { http } from 'msw';
import { riderView, vendorView } from '../db/partner-views';
import type { RiderRecord } from '../db/ops-state';
import { db } from '../db/store';
import { newId } from '../lib/ids';
import { apiError, guard, MockHttpError, mockUrl, readBody, respond } from '../lib/http';
import { requireAdmin, requirePartner } from '../lib/roles';
import {
  forgotPassword,
  resendSignUpCode,
  resetPassword,
  signIn,
  startSignUp,
  verifySignUp,
} from '../lib/accounts';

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

/** A rider record with nothing filled in yet; the application adds the rest. */
function blankRider(id: string, phone: string): RiderRecord {
  return {
    ...structuredClone(db.ops.riders[0]!),
    id,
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
}

/**
 * Partner accounts: email or mobile + password to sign in (no code), riders
 * sign up with an emailed code, laundry partners are invited by Dhulai.
 */
export const partnerHandlers = [
  http.post(
    mockUrl(API_ROUTES.partnerSignUp),
    guard(async ({ request }) => startSignUp('partner', await readBody(request, PartnerSignUp))),
  ),
  http.post(
    mockUrl(API_ROUTES.partnerResendSignUpCode),
    guard(async ({ request }) => {
      const { email } = await readBody(request, ResendSignUpCode);
      return resendSignUpCode('partner', email);
    }),
  ),
  http.post(
    mockUrl(API_ROUTES.partnerVerifySignUp),
    guard(async ({ request }) => {
      const account = verifySignUp('partner', await readBody(request, VerifySignUp));
      const rider = blankRider(newId(), account.phone);
      db.ops.riders.push(rider);
      account.riderId = rider.id;
      return respond(PartnerSession, {
        partnerId: rider.id,
        role: 'rider',
        needsApplication: true,
      });
    }),
  ),
  http.post(
    mockUrl(API_ROUTES.partnerSignIn),
    guard(async ({ request }) => {
      const { role, ...credentials } = await readBody(request, PartnerSignIn);
      const account = signIn('partner', credentials);
      if (role === 'vendor') {
        const vendor = db.ops.vendors.find((candidate) => candidate.id === account.vendorId);
        if (!vendor) return apiError('FORBIDDEN', 'Laundry partners are invited by Dhulai.');
        return respond(PartnerSession, { partnerId: vendor.id, role, needsApplication: false });
      }
      const rider = db.ops.riders.find((candidate) => candidate.id === account.riderId);
      if (!rider) return apiError('NOT_FOUND', 'This account is not a rider. Register first.');
      return respond(PartnerSession, {
        partnerId: rider.id,
        role,
        needsApplication: rider.status === 'NONE',
      });
    }),
  ),
  http.post(
    mockUrl(API_ROUTES.partnerForgotPassword),
    guard(async ({ request }) =>
      forgotPassword('partner', await readBody(request, ForgotPassword)),
    ),
  ),
  http.post(
    mockUrl(API_ROUTES.partnerResetPassword),
    guard(async ({ request }) => resetPassword('partner', await readBody(request, ResetPassword))),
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
