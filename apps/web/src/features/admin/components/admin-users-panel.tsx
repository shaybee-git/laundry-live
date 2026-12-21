'use client';

import {
  ApiError,
  useAdminMe,
  useAdminUsers,
  useInviteAdmin,
  useRemoveAdmin,
  useUpdateAdmin,
} from '@dhulai/api-client';
import { AdminEmail, type AdminUser } from '@dhulai/contracts';
import { Avatar, Button, StatusPill, Text, TextField, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { date } from '@/lib/format';
import { Panel } from './admin-page';
import { type Rights, RightsFields } from './admin-user-form';
import { Drawer } from './drawer';

function EditAdmin({
  user,
  isSelf,
  mainCount,
  limit,
  onClose,
}: {
  user: AdminUser;
  isSelf: boolean;
  mainCount: number;
  limit: number;
  onClose: () => void;
}) {
  const t = useTranslations('web.admin.settings');
  const toast = useToast();
  const update = useUpdateAdmin();
  const remove = useRemoveAdmin();
  const [rights, setRights] = useState<Rights>({ role: user.role, permissions: user.permissions });
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const conflict = (e: unknown, fallback: string) =>
    e instanceof ApiError && e.code === 'CONFLICT' ? fallback : t('errorRights');

  const save = () => {
    if (rights.role === 'sub_admin' && rights.permissions.length === 0)
      return setError(t('errorRights'));
    const demotesLast = user.role === 'main_admin' && rights.role === 'sub_admin' && mainCount <= 1;
    if (demotesLast) return setError(t('lastMain'));
    update.mutate(
      {
        adminId: user.id,
        input: {
          role: rights.role,
          permissions: rights.role === 'sub_admin' ? rights.permissions : [],
        },
      },
      {
        onSuccess: () => {
          toast.show(t('updated', { name: user.name }));
          onClose();
        },
        onError: (e) =>
          setError(
            conflict(e, rights.role === 'main_admin' ? t('limit', { limit }) : t('lastMain')),
          ),
      },
    );
  };
  const drop = () =>
    remove.mutate(user.id, {
      onSuccess: () => {
        toast.show(t('removed', { name: user.name }));
        onClose();
      },
      onError: (e) => setError(conflict(e, isSelf ? t('self') : t('lastMain'))),
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} size={48} />
        <span className="flex flex-col">
          <Text weight={600}>{user.name}</Text>
          <Text variant="caption" tone="muted">
            {user.email}
          </Text>
        </span>
      </div>
      <RightsFields value={rights} onChange={setRights} />
      {error ? (
        <p role="alert" className="m-0 text-caption text-danger-fg">
          {error}
        </p>
      ) : null}
      <Button title={t('save')} fullWidth loading={update.isPending} onPress={save} />
      {isSelf ? null : confirm ? (
        <div className="flex flex-col gap-2 rounded-[18px] border border-rim bg-soft p-4">
          <Text weight={600}>{t('removeConfirm', { name: user.name })}</Text>
          <Text variant="caption" tone="muted">
            {t('removeBody')}
          </Text>
          <Button
            title={t('remove')}
            variant="secondary"
            icon="trash2"
            loading={remove.isPending}
            onPress={drop}
          />
        </div>
      ) : (
        <Button title={t('remove')} variant="ghost" onPress={() => setConfirm(true)} />
      )}
    </div>
  );
}

function InviteForm({ mainCount, limit }: { mainCount: number; limit: number }) {
  const t = useTranslations('web.admin.settings');
  const toast = useToast();
  const invite = useInviteAdmin();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rights, setRights] = useState<Rights>({ role: 'sub_admin', permissions: [] });
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return setError(t('errorName'));
    const parsedEmail = AdminEmail.safeParse(email.trim().toLowerCase());
    if (!parsedEmail.success) return setError(t('errorEmail'));
    if (rights.role === 'sub_admin' && rights.permissions.length === 0)
      return setError(t('errorRights'));
    if (rights.role === 'main_admin' && mainCount >= limit) return setError(t('limit', { limit }));
    setError(null);
    invite.mutate(
      {
        name: name.trim(),
        email: parsedEmail.data,
        role: rights.role,
        permissions: rights.role === 'sub_admin' ? rights.permissions : [],
      },
      {
        onSuccess: () => {
          toast.show(t('invited', { email: parsedEmail.data }));
          setName('');
          setEmail('');
          setRights({ role: 'sub_admin', permissions: [] });
        },
        onError: (e) =>
          setError(
            e instanceof ApiError && e.code === 'CONFLICT'
              ? rights.role === 'main_admin' && mainCount >= limit
                ? t('limit', { limit })
                : t('exists')
              : t('errorEmail'),
          ),
      },
    );
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-3 rounded-[20px] border border-rim bg-soft p-4"
    >
      <Text weight={600}>{t('invite')}</Text>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={t('name')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
        />
        <TextField
          label={t('email')}
          type="email"
          autoComplete="off"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={120}
        />
      </div>
      <RightsFields value={rights} onChange={setRights} />
      {error ? (
        <p role="alert" className="m-0 text-caption text-danger-fg">
          {error}
        </p>
      ) : null}
      <Button title={t('invite')} type="submit" icon="plus" loading={invite.isPending} />
    </form>
  );
}

/** Admin users (main admins only): invite-only, at most `limit` main admins, always one. */
export function AdminUsersPanel() {
  const t = useTranslations('web.admin.settings');
  const ta = useTranslations('admin.account');
  const me = useAdminMe();
  const users = useAdminUsers();
  const [openId, setOpenId] = useState<string | null>(null);
  if (me.data?.role !== 'main_admin') {
    return (
      <Panel title={t('admins')}>
        <Text tone="muted">{t('mainOnly')}</Text>
      </Panel>
    );
  }
  const myId = me.data.id;
  const items = users.data?.items ?? [];
  const limit = users.data?.mainAdminLimit ?? 2;
  const mainCount = items.filter((u) => u.role === 'main_admin').length;
  const open = items.find((u) => u.id === openId) ?? null;
  return (
    <Panel title={t('admins')}>
      <Text variant="caption" tone="muted">
        {t('adminsBody', { limit })}
      </Text>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {items.map((u) => (
          <li key={u.id}>
            <button
              type="button"
              onClick={() => setOpenId(u.id)}
              className="flex min-h-14 w-full items-center gap-3 rounded-[18px] border border-rim bg-card px-3 py-2 text-left"
            >
              <Avatar name={u.name} size={40} />
              <span className="flex min-w-0 flex-1 flex-col">
                <Text weight={600}>{u.id === myId ? `${u.name} · ${t('you')}` : u.name}</Text>
                <Text variant="caption" tone="muted" className="truncate">
                  {`${u.email} · ${t('lastSignIn')}: ${u.lastSignInAt ? date(u.lastSignInAt) : t('neverSignedIn')}`}
                </Text>
              </span>
              <StatusPill
                tone={u.role === 'main_admin' ? 'live' : 'info'}
                label={ta(`role.${u.role}`)}
              />
            </button>
          </li>
        ))}
      </ul>
      <InviteForm mainCount={mainCount} limit={limit} />
      <Drawer
        title={open?.name ?? t('admins')}
        open={open !== null}
        onClose={() => setOpenId(null)}
      >
        {open ? (
          <EditAdmin
            key={open.id}
            user={open}
            isSelf={open.id === myId}
            mainCount={mainCount}
            limit={limit}
            onClose={() => setOpenId(null)}
          />
        ) : null}
      </Drawer>
    </Panel>
  );
}
