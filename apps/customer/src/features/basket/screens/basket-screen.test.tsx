import { formatPKR } from '@dhulai/utils';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { api } from '@/lib/api';
import { endSession, startSession } from '@/lib/session';
import { renderScreen } from '@/test/render';
import { BasketScreen } from './basket-screen';

/** Every figure on the basket comes from the server; the screen only shows it. */
describe('BasketScreen', () => {
  beforeEach(() => startSession('+923001234567'));
  afterEach(() => endSession());

  it('shows the server’s subtotal, promo, delivery and total', async () => {
    await renderScreen(<BasketScreen />);
    const basket = await api.basket.get();
    const { totals } = basket;

    expect(await screen.findByText(`Subtotal · ${totals.pieces} pieces`)).toBeOnTheScreen();
    expect(screen.getByText(formatPKR(totals.subtotal))).toBeOnTheScreen();
    expect(screen.getByText(`Promo ${basket.promoCode}`)).toBeOnTheScreen();
    expect(screen.getByText(`– ${formatPKR(totals.discount)}`)).toBeOnTheScreen();
    expect(
      screen.getByText(totals.deliveryFee ? formatPKR(totals.deliveryFee) : 'Free'),
    ).toBeOnTheScreen();
    // Credit is applied at payment, so the basket shows the total before it.
    // The figure counts up; its spoken label is the final value.
    expect(screen.getByLabelText(formatPKR(totals.total + totals.credit))).toBeOnTheScreen();
  });

  it('re-prices from the server when a quantity changes', async () => {
    await renderScreen(<BasketScreen />);
    expect(await screen.findByLabelText('1 piece of Kurta')).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('Add one Kurta'));
    // The count moves at once; the totals follow when the server answers.
    expect(screen.getByLabelText('2 pieces of Kurta')).toBeOnTheScreen();

    let after = await api.basket.get();
    await waitFor(async () => {
      after = await api.basket.get();
      expect(after.lines.find((l) => l.name === 'Kurta')?.quantity).toBe(2);
    });
    await waitFor(() => {
      expect(screen.getByText(`Subtotal · ${after.totals.pieces} pieces`)).toBeOnTheScreen();
      expect(screen.getByText(formatPKR(after.totals.subtotal))).toBeOnTheScreen();
      expect(
        screen.getByLabelText(formatPKR(after.totals.total + after.totals.credit)),
      ).toBeOnTheScreen();
    });
  });

  it('sends a guest to sign in before payment', async () => {
    endSession();
    await renderScreen(<BasketScreen />, { signedIn: false });
    await fireEvent.press(await screen.findByTestId('continue-to-payment'));
    expect(router.push).toHaveBeenCalledWith('/sign-in');
  });
});
