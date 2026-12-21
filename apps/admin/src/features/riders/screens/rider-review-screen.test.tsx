import { MOCK_IDS } from '@dhulai/mocks';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { api } from '@/lib/api';
import { startSession } from '@/lib/session';
import { renderScreen } from '@/test/render';
import { RiderReviewScreen } from './rider-review-screen';

describe('rider application review', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    startSession(MOCK_IDS.hamza, 'hamza@dhulai.pk');
  });

  it('approves a pending application', async () => {
    await renderScreen(<RiderReviewScreen riderId={MOCK_IDS.usman} />);
    expect(await screen.findByText('Usman Tariq')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('approve'));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect((await api.admin.rider(MOCK_IDS.usman)).status).toBe('active');
  });

  it('declines only with a reason, and the rider sees it', async () => {
    await renderScreen(<RiderReviewScreen riderId={MOCK_IDS.faisal} />);
    await fireEvent.press(await screen.findByTestId('decline'));
    expect(screen.getByTestId('confirm-decision')).toBeDisabled();

    await fireEvent.press(screen.getByText('CNIC photo unclear.'));
    await fireEvent.press(screen.getByTestId('confirm-decision'));
    await waitFor(() => expect(router.back).toHaveBeenCalled());

    const rider = await api.admin.rider(MOCK_IDS.faisal);
    expect(rider).toEqual(
      expect.objectContaining({ status: 'declined', reason: 'CNIC photo unclear.' }),
    );
  });

  it('bans an active rider with a reason', async () => {
    await renderScreen(<RiderReviewScreen riderId={MOCK_IDS.kamran} />);
    await fireEvent.press(await screen.findByTestId('ban'));
    await fireEvent.changeText(screen.getByTestId('decision-reason'), 'Cash deposits short.');
    await fireEvent.press(screen.getByTestId('confirm-decision'));
    await waitFor(async () =>
      expect((await api.admin.rider(MOCK_IDS.kamran)).status).toBe('banned'),
    );
  });
});
