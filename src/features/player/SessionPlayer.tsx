import { useEffect, useRef, useState } from 'react';
import { FileText, Pause, Play, Settings, RotateCcw, RotateCw, Subtitles, Volume2, Maximize, PlayCircle, Video } from 'lucide-react';
import { Badge, Button, Dialog, EmptyState } from '../../components/core';
import { useDemoControl, failOption } from '../../data/demo';
import { mediaUrl } from '../../data/media';
import { sessionLength } from '../../data/rules';
import type { Course } from '../../data/types';
import './SessionPlayer.css';

/**
 * Session player (Figma 12 · Play session video, 1996:14395): the video with its controls on the left and the
 * Course sessions list on the right; the active session is highlighted. Opened from a curriculum row.
 */
export function SessionPlayer({ course, index, onClose, onSelect }: { course: Course; index: number | null; onClose: () => void; onSelect: (i: number) => void }) {
  const open = index !== null;
  const [playing, setPlaying] = useState(false);
  const [retried, setRetried] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  /** Sample screen: playback position in seconds, moved by the 10 s buttons */
  const [pos, setPos] = useState<number | null>(null);
  const video = useDemoControl({ id: 'player.video', group: 'Play session', label: 'Video', dialog: true, target: 'dialog[open]', options: failOption('Fails (Video can’t be played)') }, open);
  useEffect(() => { if (open) { setPlaying(false); setRetried(0); setPos(null); } }, [index, open]);
  const i = index ?? 0;
  const s = course.sessions[i];
  /** The instructor's own upload, kept in the browser; sample courses have none and show the sample screen */
  const [src, setSrc] = useState<string | null>(null);
  const sid = s?.id;
  useEffect(() => {
    setSrc(null);
    if (!open || !sid) return;
    let alive = true;
    mediaUrl(sid).then((u) => { if (alive) setSrc(u); });
    return () => { alive = false; };
  }, [open, sid]);
  if (!s) return null;
  const length = sessionLength(s);
  const total = Math.max(s.duration, 1) * 60;
  const elapsed = Math.min(total, Math.max(0, pos ?? Math.round(total * 0.34)));
  const seek = (d: number) => {
    if (videoRef.current) videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime + d);
    else setPos(Math.min(total, Math.max(0, elapsed + d)));
  };
  /** ← / → jump 10 s, like on any video site (the native player already does 5 s when focused) */
  const onKey = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); seek(-10); }
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(10); }
  };
  const clock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  return (
    <Dialog open={open} wide title={s.title} subtitle={`Session ${String(i + 1).padStart(2, '0')} · ${s.type === 'video' ? 'Video' : s.type[0].toUpperCase() + s.type.slice(1)} · ${length}`} onClose={onClose}>
      <div className="player" onKeyDown={onKey}>
        <div className="player__main">
          {video === 'fails' ? (
            <EmptyState key={retried} tone="error" title="This video can’t be played" description="The file didn’t load or isn’t supported. Check your connection and try again." action={<Button size="sm" onClick={() => setRetried((n) => n + 1)}>Retry</Button>} />
          ) : src && s.file?.kind === 'video' ? (
            <>
              <video key={src} ref={videoRef} className="player__video" src={src} controls autoPlay playsInline aria-label={`Video: ${s.title}`} />
              <div className="player__seek">
                <Button size="sm" appearance="outlined" intent="neutral" leadingIcon={<RotateCcw aria-hidden />} onClick={() => seek(-10)}>Back 10 s</Button>
                <Button size="sm" appearance="outlined" intent="neutral" trailingIcon={<RotateCw aria-hidden />} onClick={() => seek(10)}>Forward 10 s</Button>
              </div>
            </>
          ) : src && s.file?.kind === 'pdf' ? (
            <div className="player__screen player__screen--file">
              <FileText aria-hidden />
              <strong>{s.file.name}</strong>
              <Button size="sm" onClick={() => window.open(src, '_blank', 'noopener')}>Open the PDF</Button>
            </div>
          ) : (
          <div className="player__screen">
            <button type="button" className="player__play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
            </button>
            <div className="player__bar" role="progressbar" aria-label="Playback position" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((elapsed / total) * 100)}>
              <span style={{ width: `${(elapsed / total) * 100}%` }} />
            </div>
            <div className="player__controls">
              <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}</button>
              <button type="button" aria-label="Back 10 seconds" onClick={() => seek(-10)}><RotateCcw aria-hidden /></button>
              <button type="button" aria-label="Forward 10 seconds" onClick={() => seek(10)}><RotateCw aria-hidden /></button>
              <button type="button" aria-label="Volume"><Volume2 aria-hidden /></button>
              <span className="player__time">{clock(elapsed)} / {clock(total)}</span>
              <span className="player__spacer" />
              <button type="button" aria-label="Captions"><Subtitles aria-hidden /></button>
              <button type="button" aria-label="Settings"><Settings aria-hidden /></button>
              <button type="button" aria-label="Full screen"><Maximize aria-hidden /></button>
            </div>
          </div>
          )}
          <div className="player__meta"><Badge status="neutral">{s.type === 'video' ? 'Video' : s.type}</Badge><span>{length}</span></div>
        </div>
        <aside className="player__list" aria-label="Course sessions">
          <h3>Course sessions</h3>
          <ol>
            {course.sessions.map((x, k) => (
              <li key={x.id}>
                <button type="button" className={k === i ? 'is-active' : undefined} aria-current={k === i} onClick={() => onSelect(k)}>
                  <span className="player__num">{String(k + 1).padStart(2, '0')}</span>
                  <span className="player__text">
                    <strong>{x.title}</strong>
                    <span>{k === i ? <PlayCircle aria-hidden /> : x.type === 'article' ? <FileText aria-hidden /> : <Video aria-hidden />} {x.type === 'video' ? 'Video' : x.type} · {sessionLength(x)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </Dialog>
  );
}
