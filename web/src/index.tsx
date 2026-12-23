import { forwardRef, useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Burst, usePressBurst } from './burst.js';
import { accentVars, type Ink } from './palette.js';

export { Burst, usePressBurst } from './burst.js';
export { accentVars, contrast, palette, readable, type Ink, type Palette, type Theme } from './palette.js';
export { tokens } from './tokens.js';

type ButtonAttrs = ButtonHTMLAttributes<HTMLButtonElement>;
const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(' ');

const Tick = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

export interface ButtonProps extends ButtonAttrs {
  /** `photo` is for a button on top of a picture or video. */
  variant?: 'primary' | 'secondary' | 'outline' | 'text' | 'danger' | 'photo';
  size?: 's' | 'm' | 'l';
  icon?: ReactNode;
  /** Shows a spinner and ignores presses. */
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'm', icon, loading = false, disabled, className, children, type = 'button', ...rest }, ref,
) {
  return (
    <button ref={ref} type={type} className={cx('tu-btn', className)} data-variant={variant} data-size={size} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="tu-spin" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonAttrs, 'children'> {
  icon: ReactNode;
  /** What the button does, for screen readers and the hover tip. */
  label: string;
  variant?: 'plain' | 'secondary' | 'primary';
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, variant = 'plain', className, type = 'button', ...rest }, ref,
) {
  return <button ref={ref} type={type} className={cx('tu-ibtn', className)} data-variant={variant} aria-label={label} title={label} {...rest}>{icon}</button>;
});

export interface FollowButtonProps extends Omit<ButtonAttrs, 'children' | 'onClick' | 'onToggle'> {
  on: boolean;
  onToggle: () => void;
  /** The words, so they can be translated or say Save, Join or Remind me. */
  labels?: { off: string; on: string };
  /** The icon while off. A tick shows while on. */
  icon?: ReactNode;
  /** The look while off. */
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  /** Still saving the last press: ignores new ones and looks the same, so the burst is not cut short. */
  busy?: boolean;
}

/** A button that stays on: it sinks under the finger, then springs back with a tick, a ripple and a burst. Switching off is quiet. */
export function FollowButton({ on, onToggle, labels = { off: 'Follow', on: 'Following' }, icon, variant = 'primary', size, busy = false, className, ...rest }: FollowButtonProps) {
  const { pop, pressed } = usePressBurst(on);
  return (
    <span className={cx('tu-follow', className)} data-on={on} data-pop={pop}>
      <Button {...rest} variant={on ? 'secondary' : variant} size={size} icon={on ? <Tick /> : icon} aria-pressed={on} aria-busy={busy || undefined} onClick={() => { if (busy) return; pressed(); onToggle(); }}>{on ? labels.on : labels.off}</Button>
      {pop && <Burst />}
    </span>
  );
}

/** Up to four actions in one row, equal and never stretched. On a phone the first gets its own line. */
export function ActionRow({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('tu-actions', className)} {...rest} />;
}

/** The soft glow the glass sits on. `accent` recolours everything inside, with readable text worked out for you; `ink` picks the text on filled buttons. */
export function GlassPage({ accent, ink, className, style, ...rest }: HTMLAttributes<HTMLDivElement> & { accent?: string; ink?: Ink }) {
  return <div className={cx('tu-scope tu-page', className)} style={{ ...(accent ? accentVars(accent, ink) : {}), ...style } as CSSProperties} {...rest} />;
}

export function GlassCard({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('tu-card', className)} {...rest} />;
}

/** A card that is one link: icon tile, title, small text, arrow. */
export function LinkCard({ icon, title, detail, className, ...rest }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> & { icon: ReactNode; title: string; detail?: string }) {
  return (
    <a className={cx('tu-card tu-link', className)} {...rest}>
      <i className="tu-tile" aria-hidden="true">{icon}</i>
      <span>{title}{detail && <small>{detail}</small>}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </a>
  );
}

/** Two to four numbers side by side. */
export function Stats({ items }: { items: { icon?: ReactNode; value: string; label: string }[] }) {
  return <div className="tu-stats">{items.map((s) => <div key={s.label} className="tu-stat">{s.icon}<span><b>{s.value}</b><small>{s.label}</small></span></div>)}</div>;
}

export interface TabsProps<K extends string> { label: string; items: { key: K; label: string; icon?: ReactNode }[]; value: K; onChange: (key: K) => void; className?: string }

/** Tabs in a glass strip. The arrow keys, Home and End move between them. */
export function Tabs<K extends string>({ label, items, value, onChange, className }: TabsProps<K>) {
  const strip = useRef<HTMLDivElement>(null);
  const move = (e: KeyboardEvent) => {
    const now = items.findIndex((i) => i.key === value);
    const to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const at = (to + items.length) % items.length;
    onChange(items[at].key);
    (strip.current?.children[at] as HTMLElement | undefined)?.focus();
  };
  return (
    <div ref={strip} className={cx('tu-card tu-tabs', className)} role="tablist" aria-label={label} onKeyDown={move}>
      {items.map((i) => (
        <button key={i.key} type="button" role="tab" className="tu-tab" aria-selected={i.key === value} tabIndex={i.key === value ? 0 : -1}
          onClick={(e) => { onChange(i.key); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' }); /* a tab cut off at the edge comes into view */ }}>{i.icon}{i.label}</button>
      ))}
    </div>
  );
}

/** A filter that is on or off. */
export function Chip({ on, className, ...rest }: ButtonAttrs & { on: boolean }) {
  return <button type="button" className={cx('tu-chip', className)} aria-pressed={on} {...rest} />;
}

interface ToggleProps extends Omit<ButtonAttrs, 'onChange' | 'children'> { checked: boolean; onChange: (checked: boolean) => void; label: string }

export function Switch({ checked, onChange, label, className, ...rest }: ToggleProps) {
  return <button type="button" role="switch" className={cx('tu-ctl', className)} aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} {...rest}><span className="tu-switch" /></button>;
}

export function Checkbox({ checked, onChange, label, className, ...rest }: ToggleProps) {
  return <button type="button" role="checkbox" className={cx('tu-ctl', className)} aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} {...rest}><span className="tu-check"><Tick size={16} /></span></button>;
}
