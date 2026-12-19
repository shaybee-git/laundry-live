import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '@/lib/api';
import { endSession, getSession } from '@/lib/session';
import { renderScreen } from '@/test/render';
import { VerifyScreen } from './verify-screen';

const PHONE = '+923001234567';

describe('VerifyScreen', () => {
  beforeEach(() => {
    endSession();
    jest.mocked(useLocalSearchParams).mockReturnValue({ phone: PHONE });
    jest.mocked(router.replace).mockClear();
  });

  it('fills the simulated SMS code and signs in on Verify', async () => {
    await renderScreen(<VerifyScreen />, { signedIn: false });
    await api.auth.requestOtp(PHONE);
    expect(screen.getByText('+92 300 123 4567')).toBeOnTheScreen();
    expect(screen.getByTestId('verify')).toBeDisabled();

    // The digits arrive one by one, like SMS auto-fill.
    expect(await screen.findByText('Code verified')).toBeOnTheScreen();
    expect(screen.getByTestId('verify')).toBeEnabled();

    await fireEvent.press(screen.getByTestId('verify'));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
    expect(getSession().signedIn).toBe(true);
  });

  it('shows the server’s error for a wrong code and clears the boxes', async () => {
    await renderScreen(<VerifyScreen />, { signedIn: false });
    await api.auth.requestOtp(PHONE);
    await screen.findByText('Code verified');

    await fireEvent.changeText(screen.getByLabelText('Verification code'), '1111');
    await fireEvent.press(screen.getByTestId('verify'));

    expect(await screen.findByText('That code is not right. Try again.')).toBeOnTheScreen();
    expect(screen.getByTestId('verify')).toBeDisabled();
    expect(router.replace).not.toHaveBeenCalled();
    expect(getSession().signedIn).toBe(false);
  });
});
