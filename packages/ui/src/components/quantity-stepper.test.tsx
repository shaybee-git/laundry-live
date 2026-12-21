import { fireEvent, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { renderWithKit } from '../test/render';
import { QuantityStepper } from './quantity-stepper';

function Harness({
  initial = 0,
  max,
  onAdd,
}: {
  initial?: number;
  max?: number;
  onAdd?: () => void;
}) {
  const [count, setCount] = useState(initial);
  return (
    <QuantityStepper itemName="Shirt" count={count} onChange={setCount} max={max} onAdd={onAdd} />
  );
}

describe('QuantityStepper', () => {
  it('shows "Add" at zero and turns into a stepper after the first tap', async () => {
    const onAdd = jest.fn();
    await renderWithKit(<Harness onAdd={onAdd} />);
    await fireEvent.press(screen.getByText('Add'));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('1 piece of Shirt')).toBeOnTheScreen();
    expect(screen.queryByText('Add')).toBeNull();
  });

  it('counts up and down, and goes back to "Add" at zero', async () => {
    await renderWithKit(<Harness initial={1} />);
    await fireEvent.press(screen.getByLabelText('Add one Shirt'));
    await fireEvent.press(screen.getByLabelText('Add one Shirt'));
    expect(screen.getByLabelText('3 pieces of Shirt')).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText('Remove one Shirt'));
    await fireEvent.press(screen.getByLabelText('Remove one Shirt'));
    await fireEvent.press(screen.getByLabelText('Remove one Shirt'));
    expect(screen.getByText('Add')).toBeOnTheScreen();
  });

  it('never goes above max', async () => {
    await renderWithKit(<Harness initial={2} max={2} />);
    await fireEvent.press(screen.getByLabelText('Add one Shirt'));
    expect(screen.getByLabelText('2 pieces of Shirt')).toBeOnTheScreen();
  });

  it('supports the screen-reader increment and decrement actions', async () => {
    await renderWithKit(<Harness initial={1} />);
    const stepper = screen.getByRole('adjustable');
    await fireEvent(stepper, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(screen.getByLabelText('2 pieces of Shirt')).toBeOnTheScreen();
    await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(screen.getByLabelText('1 piece of Shirt')).toBeOnTheScreen();
  });

  it('speaks Urdu labels in Urdu', async () => {
    await renderWithKit(<Harness initial={2} />, { locale: 'ur' });
    expect(screen.getByRole('adjustable')).toHaveAccessibleName(/Shirt/);
    expect(screen.queryByLabelText('2 pieces of Shirt')).toBeNull();
  });
});
