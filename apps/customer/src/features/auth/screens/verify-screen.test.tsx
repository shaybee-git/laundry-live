import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '@/lib/api';
import { endSession, getSession } from '@/lib/session';
import { renderScreen } from '@/test/render';
import { VerifyScreen } from './verify-screen';

const SIGN_UP = { phone: '+923331112233', email: 'sara.malik@example.com', password: 'Clean2026' };

describe('VerifyScreen', () => {
  beforeEach(() => {
    endSession();
    jest.mocked(useLocalSearchParams).mockReturnValue({ email: SIGN_UP.email });
    jest.mocked(router.replace).mockClear();
  });

  it('fills the simulated email code and creates the account on Verify', async () => {
    await renderScreen(<VerifyScreen />, { signedIn: false });
    await api.auth.signUp(SIGN_UP);
    expect(screen.getByText(SIGN_UP.email)).toBeOnTheScreen();
    expect(screen.getByTestId('verify')).toBeDisabled();

    // The digits arrive one by one, as if read from the email.
    expect(await screen.findByText('Code verified')).toBeOnTheScreen();
    expect(screen.getByTestId('verify')).toBeEnabled();

    await fireEvent.press(screen.getByTestId('verify'));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
    expect(getSession().signedIn).toBe(true);
  });

  it('shows the server’s error for a wrong code and clears the boxes', async () => {
    await renderScreen(<VerifyScreen />, { signedIn: false });
    await api.auth.signUp(SIGN_UP);
    await screen.findByText('Code verified');

    await fireEvent.changeText(screen.getByLabelText('Verification code'), '111111');
    await fireEvent.press(screen.getByTestId('verify'));

    expect(await screen.findByText('That code is not right. Try again.')).toBeOnTheScreen();
    expect(screen.getByTestId('verify')).toBeDisabled();
    expect(router.replace).not.toHaveBeenCalled();
    expect(getSession().signedIn).toBe(false);
  });
});
