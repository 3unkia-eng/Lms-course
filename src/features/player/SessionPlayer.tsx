import { useEffect, useRef, useState } from 'react';
import { FileText, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX, Maximize, PlayCircle, Video } from 'lucide-react';
import { Badge, Button, Dialog, EmptyState } from '../../components/core';
import { useDemoControl, failOption } from '../../data/demo';
import { mediaUrl } from '../../data/media';
import { sessionLength } from '../../data/rules';
import type { Course } from '../../data/types';
import './SessionPlayer.css';


const RATES = [1, 1.25, 1.5, 2, 0.75];
const clock = (sec: number) => {
  const t = Math.max(0, Math.floor(sec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const r = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
};

/** Control bar (reference: Play · back 10 · forward 10 · time · scrubber · duration · speed · volume · full screen) */
interface BarProps {
  playing: boolean; onToggle: () => void; onSeek: (delta: number) => void;
  time: number; duration: number; onScrub: (to: number) => void;
  rate: number; onRate: () => void; muted: boolean; onMute: () => void; onFullscreen: () => void;
}
function PlayerBar({ playing, onToggle, onSeek, time, duration, onScrub, rate, onRate, muted, onMute, onFullscreen }: BarProps) {
  return (
    <div className="player-bar" role="group" aria-label="Video controls">
      <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={onToggle}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}</button>
      <button type="button" className="player-bar__seek" aria-label="Back 10 seconds" onClick={() => onSeek(-10)}><RotateCcw aria-hidden /><span aria-hidden>10</span></button>
      <button type="button" className="player-bar__seek" aria-label="Forward 10 seconds" onClick={() => onSeek(10)}><RotateCw aria-hidden /><span aria-hidden>10</span></button>
      <span className="player-bar__time">{clock(time)}</span>
      <input type="range" className="player-bar__scrub" aria-label="Playback position" min={0} max={Math.max(duration, 1)} step={1} value={Math.min(time, Math.max(duration, 1))} onChange={(e) => onScrub(Number(e.target.value))} style={{ '--played': `${duration ? (time / duration) * 100 : 0}%` } as React.CSSProperties} />
      <span className="player-bar__time">{clock(duration)}</span>
      <button type="button" className="player-bar__rate" aria-label={`Playback speed ${rate}x`} onClick={onRate}>{rate}×</button>
      <button type="button" aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} onClick={onMute}>{muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}</button>
      <button type="button" aria-label="Full screen" onClick={onFullscreen}><Maximize aria-hidden /></button>
    </div>
  );
}

/**
 * Session player (Figma 12 · Play session video, 1996:14395): the video with its controls on the left and the
 * Course sessions list on the right; the active session is highlighted. Opened from a curriculum row.
 */
export function SessionPlayer({ course, index, onClose, onSelect }: { course: Course; index: number | null; onClose: () => void; onSelect: (i: number) => void }) {
  const open = index !== null;
  const [playing, setPlaying] = useState(false);
  const [retried, setRetried] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  /** Playback position in seconds: read from the video element, or simulated on the sample screen */
  const [pos, setPos] = useState<number | null>(null);
  const [vTime, setVTime] = useState(0);
  const [vDur, setVDur] = useState(0);
  const [vPlaying, setVPlaying] = useState(true);
  const [rate, setRate] = useState(1);
  const [muted, setMuted] = useState(false);
  const video = useDemoControl({ id: 'player.video', group: 'Play session', label: 'Video', dialog: true, target: 'dialog[open]', options: failOption('Fails (Video can’t be played)') }, open);
  useEffect(() => { if (open) { setPlaying(false); setRetried(0); setPos(null); setVTime(0); setVDur(0); setVPlaying(true); } }, [index, open]);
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
    const v = videoRef.current;
    if (v) v.currentTime = Math.min(v.duration || Infinity, Math.max(0, v.currentTime + d));
    else setPos(Math.min(total, Math.max(0, elapsed + d)));
  };
  const scrub = (to: number) => { const v = videoRef.current; if (v) v.currentTime = to; else setPos(to); };
  const nextRate = () => {
    const r = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(r);
    if (videoRef.current) videoRef.current.playbackRate = r;
  };
  const toggleMute = () => { setMuted((m) => !m); if (videoRef.current) videoRef.current.muted = !muted; };
  const togglePlay = () => { const v = videoRef.current; if (v) { if (v.paused) void v.play(); else v.pause(); } else setPlaying((p) => !p); };
  const fullscreen = () => { const el = stageRef.current; if (!el) return; if (document.fullscreenElement) void document.exitFullscreen(); else void el.requestFullscreen?.(); };
  /** ← / → jump 10 s, like on any video site (the video has no native controls) */
  const onKey = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); seek(-10); }
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(10); }
  };
  return (
    <Dialog open={open} wide title={s.title} subtitle={`Session ${String(i + 1).padStart(2, '0')} · ${s.type === 'video' ? 'Video' : s.type[0].toUpperCase() + s.type.slice(1)} · ${length}`} onClose={onClose}>
      <div className="player" onKeyDown={onKey}>
        <div className="player__main">
          {video === 'fails' ? (
            <EmptyState key={retried} tone="error" title="This video can’t be played" description="The file didn’t load or isn’t supported. Check your connection and try again." action={<Button size="sm" onClick={() => setRetried((n) => n + 1)}>Retry</Button>} />
          ) : src && s.file?.kind === 'video' ? (
            <div className="player__stage" ref={stageRef}>
              <video
                key={src} ref={videoRef} className="player__video" src={src} autoPlay playsInline muted={muted}
                aria-label={`Video: ${s.title}`}
                onClick={togglePlay}
                onLoadedMetadata={(e) => { setVDur(e.currentTarget.duration || 0); e.currentTarget.playbackRate = rate; }}
                onTimeUpdate={(e) => setVTime(e.currentTarget.currentTime)}
                onPlay={() => setVPlaying(true)} onPause={() => setVPlaying(false)}
              />
              <PlayerBar playing={vPlaying} onToggle={togglePlay} onSeek={seek} time={vTime} duration={vDur} onScrub={scrub} rate={rate} onRate={nextRate} muted={muted} onMute={toggleMute} onFullscreen={fullscreen} />
            </div>
          ) : src && s.file?.kind === 'pdf' ? (
            <div className="player__screen player__screen--file">
              <FileText aria-hidden />
              <strong>{s.file.name}</strong>
              <Button size="sm" onClick={() => window.open(src, '_blank', 'noopener')}>Open the PDF</Button>
            </div>
          ) : (
          <div className="player__screen" ref={stageRef}>
            <button type="button" className="player__play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
            </button>
            <PlayerBar playing={playing} onToggle={togglePlay} onSeek={seek} time={elapsed} duration={total} onScrub={scrub} rate={rate} onRate={nextRate} muted={muted} onMute={toggleMute} onFullscreen={fullscreen} />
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
