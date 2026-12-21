import type { Slot, SlotDay } from '@dhulai/contracts';
import { Card, PressableScale, Text, useTheme } from '@dhulai/ui';
import { karachiDayKey, karachiParts } from '@dhulai/utils';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { formatSlot } from '@/lib/format';

export interface SlotSelection {
  day: string;
  slotId: string;
}

export interface SlotPickerProps {
  days: readonly SlotDay[];
  selected: SlotSelection | null;
  /** The day shown, which may differ from the selected slot's day. */
  day: string;
  onDayChange: (day: string) => void;
  onSelect: (selection: SlotSelection) => void;
  now?: Date;
}

const noonOf = (day: string) => new Date(`${day}T12:00:00+05:00`);

function DayButton({
  day,
  on,
  label,
  onPress,
}: {
  day: string;
  on: boolean;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const date = karachiParts(noonOf(day)).day;
  const content = (
    <>
      <Text
        variant="caption"
        weight={600}
        tone={on ? colors['on-primary'] : undefined}
        style={styles.dim}
      >
        {label}
      </Text>
      <Text weight={700} tone={on ? colors['on-primary'] : undefined} style={styles.date}>
        {String(date)}
      </Text>
    </>
  );
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${label} ${date}`}
      testID={`day-${day}`}
    >
      {on ? (
        <View
          style={[
            styles.day,
            { backgroundColor: colors.primary, boxShadow: '0 10px 24px rgba(49,92,245,0.3)' },
          ]}
        >
          {content}
        </View>
      ) : (
        <Card style={styles.day}>{content}</Card>
      )}
    </PressableScale>
  );
}

function SlotButton({ slot, on, onPress }: { slot: Slot; on: boolean; onPress: () => void }) {
  const t = useTranslations();
  const { colors } = useTheme();
  const full = slot.availability === 'full';
  const note =
    slot.availability === 'full'
      ? t('slots.full')
      : slot.availability === 'few_left'
        ? t('slots.left', { count: slot.left })
        : slot.availability === 'popular'
          ? t('slots.popular')
          : t('slots.open');
  const time = formatSlot(slot.start, slot.end);
  return (
    <PressableScale
      onPress={onPress}
      disabled={full}
      accessibilityRole="radio"
      accessibilityState={{ selected: on, disabled: full }}
      accessibilityLabel={`${time}, ${note}`}
      style={styles.slotCell}
      testID={`slot-${slot.id}`}
    >
      <Card selected={on} style={[styles.slot, full ? styles.full : null]}>
        <Text weight={700}>{time}</Text>
        <Text variant="caption" weight={on ? 600 : undefined} tone={on ? colors.primary : 'muted'}>
          {note}
        </Text>
      </Card>
    </PressableScale>
  );
}

/** Day strip and two-column slot grid with live capacity (prototype `schedule`). */
export function SlotPicker({
  days,
  selected,
  day,
  onDayChange,
  onSelect,
  now = new Date(),
}: SlotPickerProps) {
  const t = useTranslations();
  const today = karachiDayKey(now);
  const current = days.find((d) => d.day === day) ?? days[0];
  const labelOf = (key: string) =>
    key === today ? t('app.today') : karachiParts(noonOf(key)).weekday;
  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.days}
        accessibilityRole="tablist"
      >
        {days.map((d) => (
          <DayButton
            key={d.day}
            day={d.day}
            on={d.day === current?.day}
            label={labelOf(d.day)}
            onPress={() => onDayChange(d.day)}
          />
        ))}
      </ScrollView>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {current?.slots.map((slot) => (
          <SlotButton
            key={slot.id}
            slot={slot}
            on={selected?.day === current.day && selected.slotId === slot.id}
            onPress={() => onSelect({ day: current.day, slotId: slot.id })}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -20 },
  days: { paddingHorizontal: 20, paddingVertical: 2, gap: 10 },
  day: {
    width: 66,
    height: 80,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    gap: 4,
  },
  dim: { opacity: 0.8 },
  date: { fontSize: 24, lineHeight: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotCell: { width: '48%', flexGrow: 1 },
  slot: { alignItems: 'flex-start', gap: 2, padding: 14 },
  full: { opacity: 0.45 },
});
