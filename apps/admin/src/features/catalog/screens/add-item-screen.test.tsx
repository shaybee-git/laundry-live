import { MOCK_IDS } from '@dhulai/mocks';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { api } from '@/lib/api';
import { startSession } from '@/lib/session';
import { renderScreen } from '@/test/render';
import { AddItemScreen } from './add-item-screen';

describe('add catalog item', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    startSession(MOCK_IDS.hamza, 'hamza@dhulai.pk');
  });

  it('needs at least one price, then publishes to the customer catalog', async () => {
    await renderScreen(<AddItemScreen />);
    await fireEvent.changeText(screen.getByTestId('item-name'), 'Sherwani');
    await fireEvent.press(screen.getByTestId('save-item'));
    expect(
      await screen.findByText('Set a price for at least one service (Rs 1 or more).'),
    ).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('price-dry_cleaning'), '1500');
    await fireEvent.press(screen.getByTestId('save-item'));
    await waitFor(() => expect(router.back).toHaveBeenCalled());

    const sherwani = (await api.catalog.get()).items.find((item) => item.name === 'Sherwani');
    expect(sherwani?.prices).toEqual({ dry_cleaning: 150_000 });
  });
});
