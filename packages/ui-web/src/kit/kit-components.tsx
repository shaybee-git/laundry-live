'use client';

import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Avatar } from '../components/avatar';
import { Button } from '../components/button';
import { CnicUpload, ScanFrame, SelfieFrame } from '../components/capture';
import { Card } from '../components/card';
import { Chip } from '../components/chip';
import { EmptyState } from '../components/empty-state';
import { IconButton } from '../components/icon-button';
import { KeypadCode, type KeypadCodeStatus } from '../components/keypad-code';
import { ListGroup, ListRow } from '../components/list-row';
import { OtpInput } from '../components/otp-input';
import { ProgressBar } from '../components/progress-bar';
import { QuantityStepper } from '../components/quantity-stepper';
import { Radio } from '../components/radio';
import { RiderMarker } from '../components/rider-marker';
import { SegmentedControl } from '../components/segmented-control';
import { Skeleton } from '../components/skeleton';
import { SlideToConfirm } from '../components/slide-to-confirm';
import { StatusPill } from '../components/status-pill';
import { Text } from '../components/text';
import { TextField } from '../components/text-field';
import { Timeline } from '../components/timeline';
import { Toggle } from '../components/toggle';
import { Towels } from '../illustrations/towels';
import { BasketDock } from '../navigation/basket-dock';
import { TabBar } from '../navigation/tab-bar';
import { PushBanner } from '../overlays/push-banner';
import { KitRow, KitSection } from './kit-section';

/** Sample order number for the kit (display format only; real IDs are UUIDs). */
const SAMPLE_ORDER = 'DH-10482';
/** The delivery code the keypad demo accepts. */
const SAMPLE_CODE = '2580';

export function KitComponents() {
  const t = useTranslations();
  const [chip, setChip] = useState<'men' | 'women'>('men');
  const [express, setExpress] = useState(false);
  const [speed, setSpeed] = useState<'standard' | 'express' | 'club'>('express');
  const [shirts, setShirts] = useState(2);
  const [extra, setExtra] = useState(0);
  const [notify, setNotify] = useState(true);
  const [starch, setStarch] = useState(false);
  const [radio, setRadio] = useState(0);
  const [phone, setPhone] = useState('300 123 4567');
  const [tab, setTab] = useState<'home' | 'orders' | 'club' | 'account'>('home');
  return (
    <KitSection title={t('kit.components')} lead={t('kit.componentsLead')}>
      <KitRow>
        <Button title={t('kit.bookPickup')} trailingIcon="chev" />
        <Button title={t('kit.secondary')} variant="secondary" />
        <Button title={t('kit.ghost')} variant="ghost" />
        <Button title={t('kit.small')} small />
        <IconButton icon="bell" accessibilityLabel={t('common.notifications')} badge={2} />
      </KitRow>
      <KitRow gap={8}>
        <Chip label={t('kit.men')} selected={chip === 'men'} onPress={() => setChip('men')} />
        <Chip label={t('kit.women')} selected={chip === 'women'} onPress={() => setChip('women')} />
        <Chip
          label={t('kit.express')}
          icon="bolt"
          selected={express}
          onPress={() => setExpress(!express)}
        />
      </KitRow>
      <KitRow gap={8}>
        <StatusPill label={t('status.live')} tone="live" />
        <StatusPill label={t('status.delivered')} tone="success" />
        <StatusPill label={t('status.awaitingPickup')} tone="warning" />
        <StatusPill label={t('status.washing')} tone="info" />
        <StatusPill label={t('status.paymentFailed')} tone="danger" />
      </KitRow>
      <SegmentedControl
        accessibilityLabel={t('kit.express')}
        value={speed}
        onChange={setSpeed}
        options={[
          { value: 'standard', label: t('kit.standard') },
          { value: 'express', label: t('kit.express') },
          { value: 'club', label: t('kit.club') },
        ]}
      />
      <KitRow gap={16}>
        <QuantityStepper itemName={t('kit.shirt')} count={shirts} onChange={setShirts} />
        <QuantityStepper itemName={t('kit.shirt')} count={extra} onChange={setExtra} />
        <Toggle value={notify} onChange={setNotify} accessibilityLabel={t('kit.notifications')} />
        <Toggle value={starch} onChange={setStarch} accessibilityLabel={t('kit.express')} />
        <span role="radiogroup" aria-label={t('kit.express')} className="flex gap-4 px-2.5">
          <Radio
            selected={radio === 0}
            onPress={() => setRadio(0)}
            accessibilityLabel={t('kit.standard')}
          />
          <Radio
            selected={radio === 1}
            onPress={() => setRadio(1)}
            accessibilityLabel={t('kit.express')}
          />
        </span>
      </KitRow>
      <TextField
        label={t('field.mobileNumber')}
        icon="phone"
        prefix="+92"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={t('field.mobilePlaceholder')}
      />
      <Card className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <Text variant="label" tabular>
            {SAMPLE_ORDER}
          </Text>
          <StatusPill label={t('status.outForDelivery')} tone="live" />
        </div>
        <ProgressBar progress={0.78} accessibilityLabel={t('order.progress')} />
        <div className="flex items-center justify-between gap-2">
          <Text variant="caption" tone="muted">
            {t('order.arrivingIn', { minutes: 18 })}
          </Text>
          <Text variant="body" weight={700} tabular>
            {t('common.rupees', { amount: '1,460' })}
          </Text>
        </div>
      </Card>
      <TabBar
        inline
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'home', label: t('tabs.home'), icon: 'home' },
          { key: 'orders', label: t('tabs.orders'), icon: 'bag', badge: 2 },
          { key: 'club', label: t('tabs.club'), icon: 'crown' },
          { key: 'account', label: t('tabs.account'), icon: 'user' },
        ]}
      />
      <PushBanner
        inline
        visible
        title={`${t('common.appName')} · ${t('order.riderNearby', { name: 'Bilal', minutes: 6 })}`}
        body={t('order.onTheWay', { order: SAMPLE_ORDER })}
      />
      <BasketDock
        inline
        count={8}
        total={t('common.rupees', { amount: '1,040' })}
        onPress={() => undefined}
      />
    </KitSection>
  );
}

export function KitPatterns() {
  const t = useTranslations();
  const [otp, setOtp] = useState('');
  const [code, setCode] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const status: KeypadCodeStatus =
    code.length < SAMPLE_CODE.length ? 'entering' : code === SAMPLE_CODE ? 'accepted' : 'rejected';
  return (
    <KitSection title={t('kit.patterns')} lead={t('kit.patternsLead')}>
      <ListGroup>
        <ListRow
          icon="moon"
          title={t('theme.title')}
          value={t('theme.system')}
          onPress={() => undefined}
        />
        <ListRow
          icon="globe"
          title={t('language.title')}
          value={t('language.en')}
          onPress={() => undefined}
        />
        <ListRow icon="bell" title={t('common.notifications')} onPress={() => undefined} />
      </ListGroup>
      <KitRow gap={12}>
        <Avatar name={t('kit.sampleName')} />
        <Avatar name="Ayesha Khan" size={56} />
        <RiderMarker />
      </KitRow>
      <Timeline
        accessibilityLabel={t('order.progress')}
        steps={[
          { key: 'placed', title: t('timeline.placed'), icon: 'check', state: 'done' },
          { key: 'picked', title: t('timeline.pickedUp'), icon: 'bag', state: 'done' },
          { key: 'washing', title: t('timeline.washing'), icon: 'drop', state: 'current' },
          { key: 'out', title: t('timeline.outForDelivery'), icon: 'bike', state: 'upcoming' },
          { key: 'done', title: t('timeline.delivered'), icon: 'home', state: 'upcoming' },
        ]}
      />
      <Text variant="label" as="h3">
        {t('field.otpLabel')}
      </Text>
      <OtpInput value={otp} onChange={setOtp} />
      <Text variant="label" as="h3">
        {t('keypad.title')}
      </Text>
      <Text variant="caption" tone="muted" as="p">
        {t('keypad.hint')}
      </Text>
      <KeypadCode value={code} onChange={setCode} status={status} />
      <SlideToConfirm
        label={confirmed ? t('confirm.done') : t('confirm.slide')}
        onConfirm={() => setConfirmed(true)}
        disabled={confirmed}
      />
      <div className="flex flex-col gap-2">
        <Skeleton height={20} width="60%" />
        <Skeleton height={14} />
        <Skeleton height={14} width="80%" />
      </div>
      <EmptyState
        art={<Towels width={140} />}
        title={t('empty.ordersTitle')}
        body={t('empty.ordersBody')}
        actionLabel={t('kit.bookPickup')}
        onAction={() => undefined}
      />
    </KitSection>
  );
}

export function KitCapture() {
  const t = useTranslations();
  return (
    <KitSection title={t('kit.capture')} lead={t('kit.captureLead')}>
      <SelfieFrame />
      <KitRow gap={12}>
        <CnicUpload side="front" />
        <CnicUpload side="back" />
      </KitRow>
      <ScanFrame height={220} />
    </KitSection>
  );
}
