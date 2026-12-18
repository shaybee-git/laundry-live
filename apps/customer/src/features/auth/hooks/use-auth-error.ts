import { ApiError } from '@dhulai/api-client';
import { useTranslations } from 'use-intl';

/** Turns an OTP request or check failure into the message shown under the field. */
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
      default:
        return t('app.errorBody');
    }
  };
}
