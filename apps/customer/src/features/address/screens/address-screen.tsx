import {
  ApiError,
  useAddresses,
  useBasket,
  usePlaceLookup,
  usePlaceSearch,
  useSaveAddress,
  useUpdateBasket,
} from '@dhulai/api-client';
import type { Address, GeoPoint } from '@dhulai/contracts';
import {
  Button,
  Chip,
  GlassView,
  Icon,
  IconButton,
  Text,
  TextField,
  useTheme,
  useToast,
} from '@dhulai/ui';
import * as Location from 'expo-location';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { goBack } from '@/components/screen';
import { Tile } from '@/components/tile';
import { useSession } from '@/lib/session';
import { DraggableMap, type MapOffset } from '../components/draggable-map';

/** Lahore, Gulberg III: where the map opens without a saved address. */
const DEFAULT_CENTRE: GeoPoint = { lat: 31.5204, lng: 74.3487 };
/** Degrees per dragged point on the stylised map. */
const DEG_PER_PT = 0.0006;
const ICONS = { home: 'home', office: 'box', other: 'heart' } as const;

const round = (n: number) => Math.round(n * 10_000) / 10_000;
const moveBy = (centre: GeoPoint, offset: MapOffset): GeoPoint => ({
  lat: round(centre.lat + offset.y * DEG_PER_PT),
  lng: round(centre.lng - offset.x * DEG_PER_PT),
});

/** Address on map (prototype `address`): opens on the basket's address once it has loaded. */
export function AddressScreen() {
  const session = useSession();
  const addresses = useAddresses();
  const basket = useBasket();
  if (session.signedIn && (!addresses.data || !basket.data)) return null;
  const start =
    addresses.data?.find((a) => a.id === basket.data?.addressId) ?? addresses.data?.[0] ?? null;
  return <AddressEditor start={start} saved={addresses.data ?? []} />;
}

/** Drag to the door, saved places as chips, zone check. */
function AddressEditor({ start, saved }: { start: Address | null; saved: Address[] }) {
  const t = useTranslations();
  const toast = useToast();
  const { colors, c } = useTheme();
  const insets = useSafeAreaInsets();
  const session = useSession();
  const update = useUpdateBasket();
  const save = useSaveAddress();

  const [selected, setSelected] = useState<Address | null>(start);
  const [centre, setCentre] = useState<GeoPoint>(start?.location ?? DEFAULT_CENTRE);
  const [point, setPoint] = useState<GeoPoint>(start?.location ?? DEFAULT_CENTRE);
  const [house, setHouse] = useState(start?.house ?? '');
  const [note, setNote] = useState(start?.riderNote ?? '');
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const place = usePlaceLookup(point);
  const search = usePlaceSearch(query);

  function pick(address: Address) {
    setSelected(address);
    setCentre(address.location);
    setPoint(address.location);
    setHouse(address.house);
    setNote(address.riderNote);
    setError(null);
  }

  const recentre = (location: GeoPoint) => {
    setSelected(null);
    setCentre(location);
    setPoint(location);
    setError(null);
  };

  const locate = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      toast.show(t('address.locationOff'));
      return;
    }
    const here = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    recentre({ lat: round(here.coords.latitude), lng: round(here.coords.longitude) });
  };

  const onSettle = (offset: MapOffset) => {
    if (offset.x === 0 && offset.y === 0) return;
    setSelected(null);
    setPoint(moveBy(centre, offset));
  };

  const served = place.data?.served ?? true;

  const confirm = () => {
    setError(null);
    if (!session.signedIn) {
      goBack();
      return;
    }
    const unchanged =
      selected && selected.house === house.trim() && selected.riderNote === note.trim();
    if (unchanged) {
      update.mutate({ addressId: selected.id }, { onSuccess: goBack });
      return;
    }
    save.mutate(
      {
        kind: selected?.kind ?? 'other',
        label: selected?.label ?? place.data?.area ?? t('address.title'),
        house: house.trim(),
        riderNote: note.trim(),
        location: point,
      },
      {
        onSuccess: (address) =>
          update.mutate(
            { addressId: address.id },
            {
              onSuccess: () => {
                toast.show(t('address.saved'));
                goBack();
              },
            },
          ),
        onError: (e) =>
          setError(
            e instanceof ApiError && e.code === 'ZONE_NOT_SERVED'
              ? t('address.notServed')
              : t('app.errorBody'),
          ),
      },
    );
  };

  return (
    <View style={styles.root}>
      <View style={styles.mapArea}>
        <DraggableMap resetKey={centre} onSettle={onSettle} label={t('address.mapHint')} />
        <IconButton
          icon="gps"
          color={colors.primary}
          accessibilityLabel={t('address.myLocation')}
          onPress={() => void locate()}
          style={styles.gps}
        />
      </View>

      <View style={[styles.top, { top: insets.top + 8 }]}>
        <IconButton icon="back" accessibilityLabel={t('common.back')} onPress={goBack} />
        <GlassView
          level="control"
          fill={c['control-fill']}
          style={[styles.search, { boxShadow: c['control-shadow'] }]}
        >
          <Icon name="search" size="s" color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('address.search')}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t('address.search')}
            style={[styles.searchInput, { color: colors.ink }]}
            returnKeyType="search"
          />
        </GlassView>
      </View>
      {query.trim().length >= 2 && search.data?.length ? (
        <GlassView
          level="sheet"
          fill={colors.sheet}
          style={[styles.results, { top: insets.top + 62, boxShadow: c['control-shadow'] }]}
        >
          {search.data.map((s) => (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              onPress={() => {
                setQuery('');
                recentre(s.location);
              }}
              style={styles.result}
            >
              <Icon name="pin" size="s" color={colors.primary} />
              <View style={styles.flex}>
                <Text weight={600}>{s.title}</Text>
                <Text variant="caption" tone="muted">
                  {s.subtitle}
                </Text>
              </View>
            </Pressable>
          ))}
        </GlassView>
      ) : null}

      <GlassView
        level="sheet"
        fill={colors.sheet}
        style={[styles.sheet, { paddingBottom: Math.max(30, insets.bottom + 16) }]}
      >
        <View style={[styles.grab, { backgroundColor: colors.rim }]} />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.sheetBody}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.row}>
            <Tile icon="pin" background={colors['tint-1']} color={colors.primary} />
            <View style={styles.flex}>
              <Text variant="label">{place.data?.street ?? ' '}</Text>
              <Text variant="caption" tone="muted">
                {place.data ? `${place.data.city} ${place.data.postcode}` : ' '}
              </Text>
            </View>
          </View>
          {!served || error ? (
            <View style={[styles.warn, { backgroundColor: colors['danger-bg'] }]}>
              <Text variant="caption" weight={600} tone={colors['danger-fg']}>
                {error ?? t('address.notServed')}
              </Text>
            </View>
          ) : null}
          {saved.length ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {saved.map((a) => (
                <Chip
                  key={a.id}
                  label={a.label}
                  icon={ICONS[a.kind]}
                  selected={selected?.id === a.id}
                  onPress={() => pick(a)}
                />
              ))}
            </ScrollView>
          ) : null}
          <View style={styles.row}>
            <View style={styles.flex}>
              <TextField
                label={t('address.house')}
                value={house}
                onChangeText={setHouse}
                maxLength={60}
              />
            </View>
            <View style={styles.flex}>
              <TextField
                label={t('address.note')}
                value={note}
                onChangeText={setNote}
                maxLength={200}
              />
            </View>
          </View>
          <Button
            title={t('address.confirm')}
            fullWidth
            disabled={!served || !place.data}
            loading={save.isPending || update.isPending}
            onPress={confirm}
            testID="confirm-address"
          />
        </ScrollView>
      </GlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  mapArea: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 290 },
  gps: { position: 'absolute', right: 20, bottom: 20 },
  top: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  search: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, height: '100%', fontSize: 15 },
  results: {
    position: 'absolute',
    left: 72,
    right: 20,
    borderRadius: 20,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    minHeight: 56,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 12,
    maxHeight: '60%',
  },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginBottom: 2 },
  sheetBody: { paddingHorizontal: 20, paddingTop: 12, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chips: { gap: 8 },
  warn: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 },
});
