import { useEffect, useRef, useState } from 'react';
import { FileText, NotebookPen, Play, Radio } from 'lucide-react';
import { GripVertical, Pencil, Trash2, Video } from '../../icons';
import type { Session, SessionType } from '../../../data/types';
import { SESSION_TYPES } from '../../../data/types';
import { sessionLength } from '../../../data/rules';
import { cx } from '../../../lib/cx';
import { CoverArt } from '../CourseCard/CourseCover';
import { Badge, IconButton } from '../../core';
import './SessionRow.css';

const TYPE_ICON: Record<SessionType, typeof Video> = { video: Video, article: FileText, quiz: NotebookPen, live: Radio };

/**
 * Session row (Composite · Figma 248:2052).
 * Booleans: Show drag handle → `editable`, Show actions → `editable`,
 * Show badge → `session.freePreview`. Drag handle reorders by mouse/touch
 * drag (pointer events) and by keyboard (ArrowUp / ArrowDown on the handle).
 */
export interface SessionRowProps {
  session: Session;
  index: number;
  total: number;
  editable?: boolean;
  selected?: boolean;
  /** Read-only rows: open the session player (Figma 1996:14395) */
  onOpen?: () => void;
  /** Editable rows: play icon opens the session player (the file can be played) */
  onPlay?: () => void;
  /** Read-only video rows: the course's cover illustration, shown when the video has no still of its own */
  cover?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onMove?: (dir: -1 | 1) => void;
  /** Drag: move this session to the index under the pointer */
  onReorder?: (toIndex: number) => void;
}

export function SessionRow({ session, index, total, editable = false, selected, onOpen, onPlay, cover, onEdit, onDelete, onMove, onReorder }: SessionRowProps) {
  const [dragging, setDragging] = useState(false);
  const rowRef = useRef<HTMLLIElement>(null);
  const cb = useRef({ onReorder, index });
  cb.current = { onReorder, index };
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    setDragging(true);
    const list = rowRef.current?.parentElement;
    const move = (ev: PointerEvent) => {
      if (!list) return;
      const rows = Array.from(list.children) as HTMLElement[];
      let to = rows.length - 1;
      for (let k = 0; k < rows.length; k++) {
        const r = rows[k].getBoundingClientRect();
        if (ev.clientY < r.top + r.height / 2) { to = k; break; }
      }
      if (to !== cb.current.index) cb.current.onReorder?.(to);
      const edge = 60;
      if (ev.clientY < edge) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - edge) window.scrollBy(0, 12);
    };
    const end = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      stop.current = null;
    };
    stop.current = end;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  const onHandleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' && index > 0) { e.preventDefault(); onMove?.(-1); }
    if (e.key === 'ArrowDown' && index < total - 1) { e.preventDefault(); onMove?.(1); }
  };

  const Icon = TYPE_ICON[session.type];
  const typeLabel = SESSION_TYPES.find((t) => t.value === session.type)?.label ?? 'Video';
  const n = index + 1;
  return (
    <li
      ref={rowRef}
      className={cx('lms-session-row', selected && 'lms-session-row--selected', dragging && 'lms-session-row--dragging', onOpen && 'lms-session-row--openable')}
      {...(onOpen ? { role: 'button', tabIndex: 0, 'aria-label': `Play session ${n}: ${session.title}`, onClick: onOpen, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } } } : {})}
    >
      {editable && (
        <button type="button" className="lms-session-row__handle" aria-label={`Reorder session ${n}. Drag, or use arrow up and down keys`} onPointerDown={startDrag} onKeyDown={onHandleKey}>
          <GripVertical aria-hidden />
        </button>
      )}
      {!editable && (session.file?.thumb || session.type === 'video') ? (
        // Read-only lists: the video's own still instead of a number (order is the list order)
        <span className="lms-session-row__thumb" aria-hidden>
          {session.file?.thumb ? <img src={session.file.thumb} alt="" /> : cover ? <CoverArt src={cover} /> : null}
        </span>
      ) : (
        <span className="lms-session-row__index" aria-hidden>{String(n).padStart(2, '0')}</span>
      )}
      <div className="lms-session-row__text">
        <span className="lms-session-row__title">
          <span className="visually-hidden">Session {n}: </span>
          {session.title}
        </span>
        <span className="lms-session-row__meta">
          <Icon aria-hidden /> {typeLabel} · {sessionLength(session)}
        </span>
      </div>
      {session.freePreview && <Badge status="info">Free preview</Badge>}
      {editable && (
        <div className="lms-session-row__actions">
          {onPlay && <IconButton appearance="ghost" label={`Play session ${n}`} icon={<Play />} onClick={onPlay} />}
          <IconButton appearance="ghost" label={`Edit session ${n}`} icon={<Pencil />} onClick={onEdit} />
          <IconButton appearance="ghost" label={`Delete session ${n}`} icon={<Trash2 />} onClick={onDelete} />
        </div>
      )}
    </li>
  );
}
