import { ApiError } from '@dhulai/api-client';
import { successHaptic, useToast } from '@dhulai/ui';
import { router } from 'expo-router';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';

/** Back to the shift home with a toast once a task step is done. */
export function useFinishTask() {
  const toast = useToast();
  return (message: string) => {
    successHaptic();
    toast.show(message);
    router.dismissTo(ROUTES.riderHome);
  };
}

/** The server's reason when it has one the rider can act on, else a generic retry line. */
export function useTaskError() {
  const t = useTranslations();
  const toast = useToast();
  return (error: unknown) =>
    toast.show(
      error instanceof ApiError && error.status >= 400 && error.status < 500
        ? error.message
        : t('app.errorBody'),
    );
}
