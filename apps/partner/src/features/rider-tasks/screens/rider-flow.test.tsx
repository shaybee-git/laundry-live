import { MOCK_IDS } from '@dhulai/mocks';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { api } from '@/lib/api';
import { startSession } from '@/lib/session';
import { renderScreen } from '@/test/render';
import { DeliverScreen } from './deliver-screen';
import { PickupScreen } from './pickup-screen';

async function taskOf(kind: 'pickup' | 'deliver') {
  const list = await api.rider.tasks();
  const task = list.tasks.find((item) => item.kind === kind);
  if (!task) throw new Error(`Bilal has no ${kind} task in the seed`);
  return api.rider.task(task.id);
}

describe('rider task steps', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    startSession(MOCK_IDS.bilal, 'rider', '+923017740112');
  });

  it('confirms a pickup only once every count matches and the bag is tagged', async () => {
    const { rerender } = await renderScreen(<></>);
    const task = await taskOf('pickup');
    await rerender(<PickupScreen taskId={task.id} />);

    await fireEvent.press(await screen.findByTestId('confirm-pickup'));
    expect(await screen.findByText('Counts don’t match yet')).toBeTruthy();
    expect(router.dismissTo).not.toHaveBeenCalled();

    for (const line of task.lines) {
      for (let i = 0; i < line.expected; i += 1)
        await fireEvent.press(screen.getByTestId(`count-${line.key}-more`));
    }
    const total = task.lines.reduce((sum, line) => sum + line.expected, 0);
    expect(screen.getByText(`${total} / ${total}`)).toBeTruthy();

    await fireEvent.press(screen.getByTestId('scan-tag'));
    await fireEvent.press(screen.getByTestId('confirm-pickup'));
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith('/(rider)'));
    expect((await api.rider.tasks()).tasks.some((item) => item.id === task.id)).toBe(false);
  });

  it('shakes on a wrong delivery code and delivers with the right one', async () => {
    const { rerender } = await renderScreen(<></>);
    const task = await taskOf('deliver');
    await rerender(<DeliverScreen taskId={task.id} />);

    const keypad = async (digits: string) => {
      for (const digit of digits)
        await fireEvent.press(await screen.findByLabelText(`Digit ${digit}`));
    };
    await keypad('1111');
    if (task.cashToCollect > 0)
      await fireEvent(screen.getByTestId('cash-received'), 'onChange', true);
    await fireEvent.press(await screen.findByTestId('mark-delivered'));
    expect(await screen.findByText('That code isn’t right. Ask the customer again.')).toBeTruthy();
    expect(router.dismissTo).not.toHaveBeenCalled();

    await keypad('4821');
    await fireEvent.press(await screen.findByTestId('mark-delivered'));
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith('/(rider)'));
  });
});
