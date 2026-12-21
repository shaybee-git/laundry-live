import { type IconName } from '@dhulai/tokens';
import { Children, Fragment, type ReactNode, isValidElement } from 'react';
import { Icon } from '../icons/icon';
import { Card } from './card';

export interface ListRowProps {
  title: string;
  icon?: IconName;
  /** Short value at the end, e.g. "Rs 1,250" or "3". */
  value?: string;
  /** Custom trailing content (a Toggle, a SegmentedControl…). Replaces the chevron. */
  trailing?: ReactNode;
  onPress?: () => void;
  testID?: string;
}

const ROW = 'flex min-h-[58px] w-full items-center gap-3 text-start';

/** Settings-style row: icon, title, value, chevron (or a control at the end). */
export function ListRow({ title, icon, value, trailing, onPress, testID }: ListRowProps) {
  const body = (
    <>
      {icon ? <Icon name={icon} color="var(--dh-primary)" /> : null}
      <span className="min-w-0 flex-1 truncate font-body text-body font-semibold text-ink">
        {title}
      </span>
      {value ? (
        <span className="truncate font-body text-caption font-normal text-muted">{value}</span>
      ) : null}
      {trailing ?? (onPress ? <Icon name="chev" size="s" color="var(--dh-muted)" /> : null)}
    </>
  );
  if (!onPress) {
    return (
      <div data-testid={testID} className={ROW}>
        {body}
      </div>
    );
  }
  return (
    <button
      type="button"
      data-testid={testID}
      onClick={onPress}
      className={`${ROW} active:opacity-60 focus-visible:outline-2 focus-visible:outline-primary`}
    >
      {body}
    </button>
  );
}

/** A card of rows separated by hairlines (prototype account groups). */
export function ListGroup({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <Card className="px-4 py-1">
      {rows.map((row, index) => (
        <Fragment key={row.key ?? index}>
          {index > 0 ? <div className="h-px bg-(--dh-c-divider)" /> : null}
          {row}
        </Fragment>
      ))}
    </Card>
  );
}
