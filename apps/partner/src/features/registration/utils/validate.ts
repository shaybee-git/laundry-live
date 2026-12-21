import {
  CnicNumber,
  Email,
  Password,
  PayoutAccount,
  type CreateRiderApplication,
} from '@dhulai/contracts';
import { normalizeCnic, normalizePkMobile } from '@dhulai/utils';
import type { RegistrationDraft } from '../draft';

/** Message keys under `partner.register.errors`. */
export type DraftError =
  | 'name'
  | 'phone'
  | 'email'
  | 'password'
  | 'selfie'
  | 'cnic'
  | 'cnicPhotos'
  | 'bike'
  | 'account'
  | 'terms';

/** "35202 1234567 1" or "3520212345671" → "35202-1234567-1"; null if not 13 digits. */
export function formatCnic(input: string): string | null {
  const normalized = normalizeCnic(input);
  return normalized && CnicNumber.safeParse(normalized).success ? normalized : null;
}

/** "0312 445 7788" → "03124457788"; IBANs are upper-cased without spaces. */
export const normalizeAccount = (input: string): string =>
  input.replace(/[\s-]/g, '').toUpperCase();

/**
 * The first problem with a step, checked before Continue (the server checks
 * again). `needsAccount`: step 1 also asks for mobile, email and password.
 */
export function validateStep(
  step: number,
  draft: RegistrationDraft,
  needsAccount = false,
): DraftError | null {
  switch (step) {
    case 0:
      if (draft.name.trim().length < 3) return 'name';
      if (!needsAccount) return null;
      if (!normalizePkMobile(draft.phone)) return 'phone';
      if (!Email.safeParse(draft.email).success) return 'email';
      return Password.safeParse(draft.password).success ? null : 'password';
    case 1:
      return draft.selfie ? null : 'selfie';
    case 2:
      if (!formatCnic(draft.cnic)) return 'cnic';
      return draft.cnicFront && draft.cnicBack ? null : 'cnicPhotos';
    default:
      if (draft.bike.trim().length < 3) return 'bike';
      if (
        !PayoutAccount.safeParse({
          kind: draft.payoutKind,
          account: normalizeAccount(draft.account),
        }).success
      )
        return 'account';
      return draft.agree ? null : 'terms';
  }
}

/** The application body, once every step is valid. */
export function toApplication(draft: RegistrationDraft): CreateRiderApplication | null {
  for (const step of [0, 1, 2, 3]) if (validateStep(step, draft)) return null;
  const cnic = formatCnic(draft.cnic);
  if (!cnic || !draft.selfie || !draft.cnicFront || !draft.cnicBack) return null;
  return {
    fullName: draft.name.trim(),
    zone: draft.zone,
    selfieUploadId: draft.selfie.uploadId,
    cnicNumber: cnic,
    cnicFrontUploadId: draft.cnicFront.uploadId,
    cnicBackUploadId: draft.cnicBack.uploadId,
    bikeRegistration: draft.bike.trim(),
    licenceUploadId: draft.licence?.uploadId ?? null,
    payout: { kind: draft.payoutKind, account: normalizeAccount(draft.account) },
    termsAccepted: true,
  };
}
