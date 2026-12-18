import type { ComponentType, SVGProps } from 'react';
import { ImagePlus, Lightbulb, Palette, Sparkles, Type } from 'lucide-react';
import { BookOpen, Layers, PlayCircle } from '../../icons';
import type { CoverIcon, Course } from '../../../data/types';
import { cx } from '../../../lib/cx';
import { slugify } from '../../../data/rules';
import './CourseCard.css';

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const ICONS: Record<CoverIcon, IconComponent> = {
  layers: Layers,
  lightbulb: Lightbulb as IconComponent,
  play: PlayCircle,
  type: Type as IconComponent,
  palette: Palette as IconComponent,
  sparkles: Sparkles as IconComponent,
  book: BookOpen,
};

/**
 * Vector cover illustrations from Figma (Course illustration 1185:8729, purple blob style), keyed by
 * course id / title slug. Exported as-is from the Course card › Cover slots on page 🟣 dashboard (239:1782).
 */
const FIGMA_COVERS: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob('../../../assets/course-illustrations/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
    .map(([path, url]) => [path.split('/').pop()!.replace('.svg', ''), url]),
);

/**
 * The same SVGs as markup, keyed by URL, so they render inline and their fills follow the
 * illustration tokens (var(--illustration-surface|blob|accent|line)) in light and dark mode.
 */
const FIGMA_COVER_MARKUP: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob('../../../assets/course-illustrations/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>)
    .map(([path, markup]) => [FIGMA_COVERS[path.split('/').pop()!.replace('.svg', '')], markup]),
);

/** A cover picture: Figma covers render inline so their colours follow the theme, uploads stay <img>. */
export function CoverArt({ src, alt = '', className }: { src: string; alt?: string; className?: string }) {
  const markup = FIGMA_COVER_MARKUP[src];
  if (markup) {
    return <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className={cx('lms-course-cover__illustration', className)} dangerouslySetInnerHTML={{ __html: markup }} />;
  }
  return <img src={src} alt={alt} className={className} />;
}

/** The cover the course really has: its upload, else the Figma cover for a sample course (by id or title). */
export function coverImage(course: Course): string | undefined {
  return course.cover?.url ?? FIGMA_COVERS[course.id] ?? (course.title ? FIGMA_COVERS[slugify(course.title)] : undefined);
}

/**
 * A calm cover for session lists: the course's own cover, else one of the blob illustrations picked from the course
 * id (always the same one for the same course), so a list never shows a flat empty tile.
 */
export function sessionCover(course: Course): string | undefined {
  const own = coverImage(course);
  if (own) return own;
  const all = Object.values(FIGMA_COVERS).sort();
  if (!all.length) return undefined;
  let h = 0;
  for (const ch of course.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return all[h % all.length];
}

/** Courses list (Figma Step 02): only the upload or the course's own Figma image, never a generated cover. */
export function listCover(course: Course): string | undefined {
  return course.cover?.url ?? FIGMA_COVERS[course.id];
}

/**
 * Course cover (Figma Course card › Cover). In the create-course flow (cover step, preview, published)
 * the upload wins, then the Figma or 3D cover for the course, then the default 3D cover.
 * On the Courses list (`list`) only the upload or the Figma image is shown, otherwise the icon.
 */
export function CourseCover({ course, size = 'card', list = false, className }: { course: Course; size?: 'card' | 'preview'; list?: boolean; className?: string }) {
  const src = list ? listCover(course) : coverImage(course);
  const Icon = ICONS[course.coverIcon] ?? Layers;
  // Bug #6: in the create flow a course without a cover shows an honest empty slot, never a sample picture,
  // so the preview matches the "Add a cover image" checklist item.
  if (!src && !list) {
    return (
      <div className={cx('lms-course-cover', 'lms-course-cover--empty', `lms-course-cover--${size}`, className)}>
        <ImagePlus className="lms-course-cover__icon" aria-hidden />
        <span className="lms-course-cover__empty-label">No cover yet</span>
      </div>
    );
  }
  return (
    <div className={cx('lms-course-cover', `lms-course-cover--${size}`, className)}>
      {src ? (
        <CoverArt src={src} className="lms-course-cover__image" />
      ) : (
        <Icon className="lms-course-cover__icon" aria-hidden />
      )}
    </div>
  );
}
