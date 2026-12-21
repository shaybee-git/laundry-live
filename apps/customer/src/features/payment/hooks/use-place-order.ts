import { ApiError, useCheckout } from '@dhulai/api-client';
import { useToast } from '@dhulai/ui';
import { router } from 'expo-router';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';

/** Pays for the basket and opens Order placed. One idempotency key per attempt (see useCheckout). */
export function usePlaceOrder() {
  const t = useTranslations();
  const toast = useToast();
  const checkout = useCheckout();
  const place = (paymentMethodId: string) =>
    checkout.mutate(paymentMethodId, {
      onSuccess: (order) => {
        if (router.canDismiss()) router.dismissAll();
        router.replace(ROUTES.placed(order.id));
      },
      onError: (e) =>
        toast.show(
          e instanceof ApiError && e.code === 'PAYMENT_DECLINED'
            ? t('payment.declined')
            : e instanceof ApiError && e.code === 'CONFLICT'
              ? t('payment.linkFirst')
              : t('app.errorBody'),
        ),
    });
  return { place, pending: checkout.isPending };
}
