import { TYPE_SCALE, type TypeRole } from '@dhulai/tokens';

const ROLE_CLASSES: Record<TypeRole, string> = {
  display: 'font-display text-display',
  title: 'font-display text-title',
  heading: 'font-display text-heading',
  label: 'font-display text-label',
  body: 'font-body text-body',
  caption: 'font-body text-caption',
};

export function TypeScale() {
  return (
    <div className="flex flex-col gap-3">
      {(Object.keys(ROLE_CLASSES) as TypeRole[]).map((role) => (
        <div key={role}>
          <p className={`${ROLE_CLASSES[role]} text-ink`}>
            {role === 'display' || role === 'title' ? 'Rs 1,250' : 'Fresh, folded, on time'}
          </p>
          <p className="text-caption font-normal text-muted">
            {role} · {TYPE_SCALE[role].size}/{TYPE_SCALE[role].weight}
          </p>
        </div>
      ))}
      <p lang="ur" dir="rtl" className="self-start font-urdu text-heading text-ink">
        اردو
      </p>
    </div>
  );
}

// Status is always a dot plus a label, never colour alone.
const STATUSES = [
  { label: 'Delivered', pill: 'bg-success-bg text-success-fg', dot: 'bg-success' },
  { label: 'Running late', pill: 'bg-warning-bg text-warning-fg', dot: 'bg-warning' },
  { label: 'Pickup failed', pill: 'bg-danger-bg text-danger-fg', dot: 'bg-danger' },
  { label: 'Out for delivery', pill: 'bg-info-bg text-info-fg', dot: 'bg-info' },
] as const;

export function StatusPills() {
  return (
    <div className="flex flex-wrap gap-2">
      {STATUSES.map((status) => (
        <span
          key={status.label}
          className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-caption font-semibold ${status.pill}`}
        >
          <span aria-hidden className={`size-2 rounded-pill ${status.dot}`} />
          {status.label}
        </span>
      ))}
    </div>
  );
}
