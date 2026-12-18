import { fireEvent, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { renderWithKit } from '../test/render';
import { SegmentedControl } from './segmented-control';

const OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const;

type Mode = (typeof OPTIONS)[number]['value'];

function Harness({ onChange }: { onChange?: (value: Mode) => void }) {
  const [value, setValue] = useState<Mode>('light');
  return (
    <SegmentedControl
      options={OPTIONS}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      accessibilityLabel="Appearance"
    />
  );
}

describe('SegmentedControl', () => {
  it('exposes a tab list with one selected tab', async () => {
    await renderWithKit(<Harness />);
    // The container is a grouping, not a focus stop: found by its label, checked by its role.
    expect(screen.getByLabelText('Appearance').props.accessibilityRole).toBe('tablist');
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: 'Light' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Dark' })).not.toBeSelected();
  });

  it('selects the pressed option and reports it', async () => {
    const onChange = jest.fn();
    await renderWithKit(<Harness onChange={onChange} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Dark' }));
    expect(onChange).toHaveBeenCalledWith('dark');
    expect(screen.getByRole('tab', { name: 'Dark' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Light' })).not.toBeSelected();
  });

  it('keeps the same options and selection in right-to-left Urdu', async () => {
    const onChange = jest.fn();
    await renderWithKit(<Harness onChange={onChange} />, { locale: 'ur' });
    await fireEvent.press(screen.getByRole('tab', { name: 'System' }));
    expect(onChange).toHaveBeenCalledWith('system');
    expect(screen.getByRole('tab', { name: 'System' })).toBeSelected();
  });
});
