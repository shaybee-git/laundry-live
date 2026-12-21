import { fireEvent, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { renderWithKit } from '../test/render';
import { OtpInput } from './otp-input';

function Harness({ onComplete, length }: { onComplete?: (code: string) => void; length?: number }) {
  const [code, setCode] = useState('');
  return <OtpInput value={code} onChange={setCode} onComplete={onComplete} length={length} />;
}

describe('OtpInput', () => {
  it('shows each typed digit in its own box', async () => {
    await renderWithKit(<Harness />);
    await fireEvent.changeText(screen.getByLabelText('Verification code'), '12');
    // The boxes are hidden from screen readers; the input itself carries the code.
    expect(screen.getByText('1', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('2', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByText('1')).toBeNull();
  });

  it('drops anything that is not a digit and stops at the code length', async () => {
    await renderWithKit(<Harness />);
    const input = screen.getByLabelText('Verification code');
    await fireEvent.changeText(input, '4a-5 6789');
    expect(input).toHaveDisplayValue('4567');
  });

  it('calls onComplete once the code is full, with the code', async () => {
    const onComplete = jest.fn();
    await renderWithKit(<Harness onComplete={onComplete} />);
    const input = screen.getByLabelText('Verification code');
    await fireEvent.changeText(input, '123');
    expect(onComplete).not.toHaveBeenCalled();
    await fireEvent.changeText(input, '1234');
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('supports other code lengths', async () => {
    const onComplete = jest.fn();
    await renderWithKit(<Harness length={6} onComplete={onComplete} />);
    await fireEvent.changeText(screen.getByLabelText('Verification code'), '123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('offers SMS autofill on both platforms', async () => {
    await renderWithKit(<Harness />);
    const input = screen.getByLabelText('Verification code');
    expect(input.props.textContentType).toBe('oneTimeCode');
    expect(input.props.autoComplete).toBe('sms-otp');
    expect(input.props.keyboardType).toBe('number-pad');
  });
});
