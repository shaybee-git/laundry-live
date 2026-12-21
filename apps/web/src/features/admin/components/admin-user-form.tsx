'use client';

import { AdminPermission, type AdminRole } from '@dhulai/contracts';
import { Chip, SegmentedControl, Text } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';

export interface Rights {
  role: AdminRole;
  permissions: AdminPermission[];
}

/** Role switch plus one-by-one page rights (sub-admins only; main admins open everything). */
export function RightsFields({
  value,
  onChange,
}: {
  value: Rights;
  onChange: (next: Rights) => void;
}) {
  const t = useTranslations('admin.account');
  const tw = useTranslations('web.admin.settings');
  const flip = (p: AdminPermission) =>
    onChange({
      ...value,
      permissions: value.permissions.includes(p)
        ? value.permissions.filter((x) => x !== p)
        : [...value.permissions, p],
    });
  return (
    <>
      <SegmentedControl<AdminRole>
        accessibilityLabel={tw('role')}
        value={value.role}
        onChange={(role) => onChange({ ...value, role })}
        options={(['sub_admin', 'main_admin'] as const).map((r) => ({
          value: r,
          label: t(`role.${r}`),
        }))}
      />
      {value.role === 'sub_admin' ? (
        <div className="flex flex-col gap-2">
          <Text variant="caption" tone="muted">
            {tw('rights')}
          </Text>
          <div className="flex flex-wrap gap-2">
            {AdminPermission.options.map((p) => (
              <Chip
                key={p}
                label={t(`permission.${p}`)}
                selected={value.permissions.includes(p)}
                onPress={() => flip(p)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
