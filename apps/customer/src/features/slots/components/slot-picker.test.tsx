import type { SlotDay } from '@dhulai/contracts';
import { fireEvent, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { renderScreen } from '@/test/render';
import { SlotPicker, type SlotSelection } from './slot-picker';

const NOW = new Date('2026-12-19T04:00:00+05:00');
const DAYS: SlotDay[] = [
  {
    day: '2026-12-19',
    slots: [
      { id: 'a', start: '09:00', end: '11:00', availability: 'full', left: 0 },
      { id: 'b', start: '11:00', end: '13:00', availability: 'few_left', left: 2 },
      { id: 'c', start: '18:00', end: '20:00', availability: 'popular', left: 9 },
    ],
  },
  {
    day: '2026-12-20',
    slots: [{ id: 'd', start: '14:00', end: '16:00', availability: 'open', left: 12 }],
  },
];

function Harness({ onSelect }: { onSelect: (s: SlotSelection) => void }) {
  const [day, setDay] = useState(DAYS[0]!.day);
  const [selected, setSelected] = useState<SlotSelection | null>(null);
  return (
    <SlotPicker
      days={DAYS}
      day={day}
      selected={selected}
      now={NOW}
      onDayChange={setDay}
      onSelect={(s) => {
        setSelected(s);
        onSelect(s);
      }}
    />
  );
}

describe('SlotPicker', () => {
  it('labels today and shows each slot with its capacity', async () => {
    await renderScreen(<Harness onSelect={jest.fn()} />);
    expect(screen.getByLabelText('Today 19')).toBeOnTheScreen();
    expect(screen.getByLabelText('Sun 20')).toBeOnTheScreen();
    expect(screen.getByLabelText('9 – 11 am, Full')).toBeOnTheScreen();
    expect(screen.getByLabelText('11 – 1 pm, 2 left')).toBeOnTheScreen();
    expect(screen.getByLabelText('6 – 8 pm, Popular')).toBeOnTheScreen();
  });

  it('does not let a full slot be picked', async () => {
    const onSelect = jest.fn();
    await renderScreen(<Harness onSelect={onSelect} />);
    expect(screen.getByTestId('slot-a')).toBeDisabled();
    await fireEvent.press(screen.getByTestId('slot-a'));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('selects a slot, and switching day shows that day’s slots', async () => {
    const onSelect = jest.fn();
    await renderScreen(<Harness onSelect={onSelect} />);
    await fireEvent.press(screen.getByTestId('slot-c'));
    expect(onSelect).toHaveBeenCalledWith({ day: '2026-12-19', slotId: 'c' });
    expect(screen.getByTestId('slot-c')).toBeSelected();

    await fireEvent.press(screen.getByTestId('day-2026-12-20'));
    expect(screen.queryByTestId('slot-c')).toBeNull();
    await fireEvent.press(screen.getByTestId('slot-d'));
    expect(onSelect).toHaveBeenLastCalledWith({ day: '2026-12-20', slotId: 'd' });
  });
});
