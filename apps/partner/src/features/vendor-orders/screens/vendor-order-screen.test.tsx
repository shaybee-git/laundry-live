import { MOCK_IDS } from '@dhulai/mocks';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { api } from '@/lib/api';
import { startSession } from '@/lib/session';
import { renderScreen } from '@/test/render';
import { VendorOrderScreen } from './vendor-order-screen';

describe('laundry partner order stages', () => {
  beforeEach(() => startSession(MOCK_IDS.sparkle, 'vendor', '+923215571200'));

  it('moves a received bag through washing and pressing, then asks the rider to collect', async () => {
    const { rerender } = await renderScreen(<></>);
    const received = (await api.vendor.orders()).items.find((order) => order.stage === 'received');
    if (!received) throw new Error('Sparkle has no received bag in the seed');
    await rerender(<VendorOrderScreen orderId={received.id} />);

    await fireEvent.press(await screen.findByText('Move to Washing'));
    await fireEvent.press(await screen.findByText('Move to Pressing'));
    await fireEvent.press(await screen.findByText('Mark done · notify rider'));
    expect(await screen.findByText('Waiting for rider to collect')).toBeTruthy();

    await waitFor(async () => {
      const order = await api.vendor.order(received.id);
      expect(order).toEqual(expect.objectContaining({ stage: 'ready', awaitingRider: true }));
    });
  });

  it('cannot skip a stage: the server refuses a jump straight to ready', async () => {
    await renderScreen(<></>);
    const received = (await api.vendor.orders()).items.find((order) => order.stage === 'received');
    if (!received) throw new Error('Sparkle has no received bag in the seed');
    await expect(api.vendor.advance(received.id, 'ready')).rejects.toMatchObject({ status: 409 });
  });
});
