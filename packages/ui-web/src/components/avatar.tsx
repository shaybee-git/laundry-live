export interface AvatarProps {
  /** Full name; the initials are drawn and the name is spoken. */
  name: string;
  size?: number;
  /** Image URL; initials show underneath until it loads. */
  uri?: string;
  background?: string;
  color?: string;
}

const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

/** Round avatar with initials, or a photo over them. */
export function Avatar({
  name,
  size = 44,
  uri,
  background = '#315CF5',
  color = '#FFFFFF',
}: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-bold"
      style={{ width: size, height: size, background, color, fontSize: size * 0.32 }}
    >
      <span aria-hidden="true">{initials(name)}</span>
      {uri ? <img src={uri} alt="" className="absolute inset-0 size-full object-cover" /> : null}
    </span>
  );
}
