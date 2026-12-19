import { ApiError } from '@dhulai/api-client';
import { useTranslations } from 'use-intl';

/** Turns a sign-in or code failure into the message shown under the field. */
export function useAuthError() {
  const t = useTranslations();
  return (error: unknown): string => {
    if (!(error instanceof ApiError)) return t('app.errorBody');
    switch (error.code) {
      case 'OTP_INVALID':
        return t('auth.wrongCode');
      case 'OTP_EXPIRED':
        return t('auth.expired');
      case 'RATE_LIMITED':
        return t('auth.tooMany');
      case 'VALIDATION_FAILED':
        return t('auth.invalidPhone');
      case 'NOT_FOUND':
        return t('partner.auth.noRider');
      case 'FORBIDDEN':
        return t('partner.auth.invitedOnly');
      case 'CONFLICT':
        return t('partner.auth.alreadyRider');
      default:
        return t('app.errorBody');
    }
  };
}
