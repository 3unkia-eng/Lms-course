import { cx } from '../../../lib/cx';
import './Avatar.css';

/** Avatar (Core · Figma 246:1830). Initials from the first two words. */
export interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  /** Optional photo (public/avatars); initials stay as the accessible fallback */
  src?: string;
  className?: string;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const chars = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : [parts[0] ?? ''];
  return chars.map((p) => Array.from(p)[0] ?? '').join('').toUpperCase();
}

export function Avatar({ name, size = 'md', src, className }: AvatarProps) {
  return (
    <span className={cx('lms-avatar', `lms-avatar--${size}`, className)} role="img" aria-label={name}>
      {src ? <img className="lms-avatar__img" src={src} alt="" /> : initials(name)}
    </span>
  );
}

const PHOTOS: Record<string, string> = {
  'Sanaz Kiani': 'sanaz', 'Sheida Bakhshi': 'sheida', 'Reza Karimi': 'reza',
  'Kimiya Kalhor': 'kimiya', 'Laleh Moradi': 'laleh', 'Mina Ahmadi': 'mina',
  'Ali Parsa': 'ali', 'Neda Maleki': 'neda', 'Omid Rahimi': 'omid',
  'Sara Jafari': 'sara', 'Arash Nouri': 'arash', 'Parisa Hosseini': 'parisa', 'Kian Sadeghi': 'kian',
};
/** Photo path for the people that have one in the Figma design (relative to the page). */
export function photoFor(name: string): string | undefined {
  const f = PHOTOS[name];
  return f ? `./avatars/${f}.jpg` : undefined;
}
