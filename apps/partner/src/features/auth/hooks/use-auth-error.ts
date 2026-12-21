import { ApiError } from '@dhulai/api-client';
import { useTranslations } from 'use-intl';

/** Turns a sign-in, code or reset failure into the message shown under the field. */
export function useAuthError(context: 'password' | 'code' = 'password') {
  const t = useTranslations();
  return (error: unknown): string => {
    if (!(error instanceof ApiError)) return t('app.errorBody');
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
        return t('auth.wrongPassword');
      case 'EMAIL_TAKEN':
        return t('auth.emailTaken');
      case 'PHONE_TAKEN':
        return t('auth.phoneTaken');
      case 'OTP_INVALID':
        return t('auth.wrongCode');
      case 'OTP_EXPIRED':
        return t('auth.expired');
      case 'RESET_LINK_INVALID':
        return t('auth.linkInvalid');
      case 'RATE_LIMITED':
        return t(context === 'code' ? 'auth.tooMany' : 'auth.lockedOut');
      case 'VALIDATION_FAILED':
        return t('auth.passwordRule');
      case 'NOT_FOUND':
        return t('partner.auth.noRider');
      case 'FORBIDDEN':
        return t('partner.auth.invitedOnly');
      default:
        return t('app.errorBody');
    }
  };
}
