import { useEffect, useRef, useState, type DragEvent } from 'react';
import { CircleCheck, CircleHelp, Radio, ExternalLink, RefreshCw, FileText, ListVideo, Loader2, TriangleAlert, Upload as UploadIcon, X } from 'lucide-react';
import { Calendar, Clock, Trash2, Video } from '../components/icons';
import { SessionRow } from '../components/composite';
import { Button, Card, Dialog, ChoiceGroup, EmptyState, IconButton, Input, ProgressBar } from '../components/core';
import { mediaUrl, saveMedia } from '../data/media';
import { useStore } from '../data/store';
import { type Session, type SessionFile, type SessionType } from '../data/types';
import { LIVE_MINUTES, MINUTES_PER_PAGE, QUIZ_MINUTES, SESSION_FILE_MAX_GB, SESSION_FILE_RULES, formatBytes, formatClock, formatMinutes, totalMinutes } from '../data/rules';
import { pdfPages, videoSeconds } from '../lib/mediaDuration';
import { usePrototype, wait } from '../data/prototype';
import { useDemoActions, useDemoControl, failOption } from '../data/demo';
import { useToast } from '../app/toast';
import { useWizard } from '../features/wizard/useWizard';
import './pages.css';

/**
 * No duration field (UX review 2026-12-03): the length comes from the content itself.
 * Video → read from the file; Article → PDF pages × reading time; Live → date + start time; Quiz → estimate.
 */
/** `minutes` is only asked for when the browser can't read a video's length (e.g. some HEVC .mov files) */
type Draft = { title: string; type: SessionType; freePreview: boolean; file: SessionFile | null; date: string; time: string; minutes: string };
const EMPTY: Draft = { title: '', type: 'video', freePreview: false, file: null, date: '', time: '', minutes: '' };
type Upload = { state: 'idle' } | { state: 'uploading'; name: string; size: number; progress: number } | { state: 'error'; reason: string; prototypeSwitch?: boolean };
type Field = 'title' | 'file' | 'date' | 'time' | 'minutes';
/** Video or PDF, judged by MIME type first and extension second (Mac files can have an empty type or an upper-case extension) */
function fileKind(file: File): 'video' | 'pdf' | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (file.type.startsWith('video/') || (SESSION_FILE_RULES.video.exts as readonly string[]).includes(ext)) return 'video';
  if (file.type === 'application/pdf' || ext === 'pdf') return 'pdf';
  return null;
}
const hasContent = (t: SessionType): t is 'video' | 'article' => t === 'video' || t === 'article';
const today = () => new Date().toISOString().slice(0, 10);

/** 05 · Add Sessions, step 3 (Figma 252:2712) + Empty / Session expired states */
const SESSION_CHOICES = [
  { value: 'video' as const, title: 'Video', description: 'Recorded lesson', icon: <Video /> },
  { value: 'article' as const, title: 'Article', description: 'Read and learn', icon: <FileText /> },
  { value: 'quiz' as const, title: 'Quiz', description: 'Test knowledge', icon: <CircleHelp /> },
  { value: 'live' as const, title: 'Live session', description: 'Teach in real time', icon: <Radio /> },
];

export default function AddSessions() {
  const [showTypes, setShowTypes] = useState(false);
  /** The "Uploaded" confirmation stays in the modal for a moment before it closes */
  const [doneModal, setDoneModal] = useState<{ name: string; text: string } | null>(null);
  const pickRef = useRef<HTMLInputElement>(null);
  const { course, update, goTo } = useWizard('sessions');
  const { addSession, updateSession, removeSession, moveSession, reorderSession, updateCourse } = useStore();
  const toast = useToast();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const titleRef = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);
  const dateRef = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);
  const timeRef = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);
  const dropRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { settings: proto } = usePrototype();
  const { setValue: setDemo } = useDemoActions();
  const sessionUpload = useDemoControl({ id: 'session.upload', group: 'Sessions', label: 'Session file upload', target: '#section-sessions', options: failOption('Fails at 60%') });
  const [upload, setUpload] = useState<Upload>({ state: 'idle' });
  const [drag, setDrag] = useState(false);
  /** Latest form values: the upload loop runs for seconds and must see what was typed meanwhile */
  const draftRef = useRef<Draft>(EMPTY);
  /** The File just picked (its bytes are kept in IndexedDB under the session id so the preview can play it) */
  const pickedFile = useRef<File | null>(null);
  draftRef.current = draft;
  const editingRef = useRef<string | null>(null);
  editingRef.current = editing;
  const alive = useRef(true);
  useEffect(() => {
    // Set on mount too: React StrictMode (dev) runs this cleanup once before the real mount.
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  /** Bumped by Cancel so a running upload loop stops */
  const uploadRun = useRef(0);
  /** Local preview of the picked file (prototype: the file never leaves the browser) */
  const [preview, setPreview] = useState<string | null>(null);
  /** Number of the session that was just saved by itself (the form stays open on it, with its preview) */
  const [savedAs, setSavedAs] = useState<number | null>(null);
  /** URL owned by the media store (shared with the player): the form must not revoke it */
  const sharedUrl = useRef<string | null>(null);
  useEffect(() => () => { if (preview && preview !== sharedUrl.current) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => { if (upload.state === 'error') setPreview(null); }, [upload.state]);

  if (!course) return null;

  const count = course.sessions.length;
  const resetForm = () => { setShowTypes(false); uploadRun.current++; pickedFile.current = null; setDraft(EMPTY); setUpload({ state: 'idle' }); setPreview(null); setSavedAs(null); };

  /** Figma v3 Add session › File upload: validate, "upload" with progress, then read the duration from the file */
  const handleFile = async (file: File | undefined) => {
    if (!file || !hasContent(draft.type)) return;
    const picked = fileKind(file);
    if (!picked) {
      setUpload({ state: 'error', reason: `“${file.name}” isn’t a video or a PDF. Choose an MP4, MOV or WebM video, or a PDF.` });
      return;
    }
    // Picked a PDF while Type is Video (or the other way round): follow the file instead of failing.
    const sessionType: 'video' | 'article' = picked === 'video' ? 'video' : 'article';
    if (sessionType !== draft.type) {
      setDraft((d) => ({ ...d, type: sessionType, file: null }));
      toast.show({ tone: 'info', message: `Type changed to ${sessionType === 'video' ? 'Video' : 'Article'} to match the file.` });
    }
    if (file.size > SESSION_FILE_MAX_GB * 1024 ** 3) {
      setUpload({ state: 'error', reason: `This file is ${formatBytes(file.size)}. Lesson files can be up to ${SESSION_FILE_MAX_GB} GB.` });
      return;
    }
    const kind = picked;
    const measuring = kind === 'video' ? videoSeconds(file) : pdfPages(file);
    // Paced like a real upload: about 2 s for a small file, up to 8 s for a big one, so every state is visible.
    const run = ++uploadRun.current;
    setSavedAs(null);
    setPreview(URL.createObjectURL(file)); // playable as soon as the file is picked, while it uploads
    const derived = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, (ch) => ch.toUpperCase());
    // Title appears at once, so it can be edited while the file uploads
    if (!editingRef.current) { setDraft((d) => ({ ...d, title: d.title || derived })); setErrors((e) => ({ ...e, title: undefined })); }
    const total = Math.min(8000, 2000 + (file.size / (50 * 1024 * 1024)) * 1000);
    const tick = 100;
    for (let t = 0; t <= total; t += tick) {
      if (!alive.current || run !== uploadRun.current) return;
      const progress = Math.min(100, Math.round((t / total) * 100));
      setUpload({ state: 'uploading', name: file.name, size: file.size, progress });
      if (progress >= 60 && (sessionUpload === 'fails' || proto.offline)) {
        setUpload(proto.offline
          ? { state: 'error', reason: 'You’re offline. Connect to upload this file.' }
          : { state: 'error', reason: `Upload of “${file.name}” stopped at 60%. Check your connection and try again.`, prototypeSwitch: true });
        return;
      }
      await wait(tick);
    }
    const measured = await measuring;
    if (!alive.current) return;
    // A PDF whose pages can't be counted is estimated from its size (about 60 KB per page).
    const pageCount = kind === 'pdf' ? measured ?? Math.max(1, Math.round(file.size / (60 * 1024))) : undefined;
    if (run !== uploadRun.current) return;
    setUpload({ state: 'idle' });
    setDoneModal({ name: file.name, text: kind === 'video' ? (measured ? `${formatClock(measured)} long` : 'Length could not be read') : `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` });
    window.setTimeout(() => {
      if (!alive.current) return;
      setDoneModal(null);
      // The uploaded video is the next thing to look at: bring its player into view, like Studio-style uploaders do
      window.setTimeout(() => document.getElementById('session-form')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250);
    }, 1800);
    setDraft((d) => ({
      ...d,
      title: d.title || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, (ch) => ch.toUpperCase()),
      minutes: '',
      file: { name: file.name, size: file.size, kind, ...(kind === 'video' ? (measured ? { seconds: measured } : {}) : { pages: pageCount }) },
    }));
    pickedFile.current = file;
    setErrors((e) => ({ ...e, file: undefined, title: undefined }));
    // Video-first (YouTube style): a new session is saved by itself once the file is in and its length is known.
    // The title is whatever was typed while it uploaded, else the file name. Edits and unreadable lengths keep the manual Save.
    const known = kind === 'pdf' || !!measured;
    if (!editingRef.current && known) {
      const d = draftRef.current;
      const title = (d.title.trim() || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, (ch) => ch.toUpperCase()));
      const f: SessionFile = { name: file.name, size: file.size, kind, ...(kind === 'video' ? { seconds: measured as number } : { pages: pageCount }) };
      const duration = kind === 'video' ? Math.max(1, Math.round((measured as number) / 60)) : Math.max(1, (pageCount ?? 1) * MINUTES_PER_PAGE);
      const sid = addSession(course.id, { title, type: sessionType, duration, freePreview: d.freePreview, file: f });
      void saveMedia(sid, file);
      update({});
      // Stay on this session with its preview (like before); "Add another session" clears the form.
      setEditing(sid);
      setSavedAs(count + 1);
      setDraft((x) => ({ ...x, title }));
      toast.show({ tone: 'success', message: `“${title}” added as session ${count + 1}, saved automatically.`, actionLabel: 'Review', onAction: () => goTo('preview'), duration: 6000 });
      return;
    }
    toast.show({ tone: 'success', message: kind === 'video' ? (measured ? `Uploaded · ${formatClock(measured)} long` : 'Uploaded. Add the length below, this browser couldn’t read it.') : `Uploaded · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}, about ${pageCount! * MINUTES_PER_PAGE} min read` });
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files?.[0]); };
  const removeFile = () => { pickedFile.current = null; setDraft((d) => ({ ...d, file: null })); setPreview(null); };
  const cancelUpload = () => { uploadRun.current++; setDoneModal(null); setUpload({ state: 'idle' }); setPreview(null); toast.show({ tone: 'info', message: 'Upload cancelled.' }); };
  /** Upload first: the entry buttons open the file chooser straight away; the title follows from the file name. */
  const pickFile = () => { setEditing(null); resetForm(); setTimeout(() => pickRef.current?.click(), 0); };
  const focusForm = () => {
    titleRef.current?.focus();
    titleRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  const onSave = () => {
    // F3: a title, plus the content (video/PDF) or, for live sessions, when it starts
    const e: typeof errors = {};
    if (!draft.title.trim()) e.title = 'Give the session a title';
    if (hasContent(draft.type) && !draft.file) e.file = draft.type === 'video' ? 'Upload the video for this session' : 'Upload the PDF for this session';
    if (draft.type === 'live') {
      if (!draft.date) e.date = 'Pick a date';
      else if (draft.date < today()) e.date = 'Pick today or a later date';
      if (!draft.time) e.time = 'Pick a start time';
    }
    setErrors(e);
    if (e.title) return titleRef.current?.focus();
    if (e.file) return dropRef.current?.focus();
    if (e.date) return dateRef.current?.focus();
    if (e.time) return timeRef.current?.focus();
    const f = hasContent(draft.type) ? draft.file! : undefined;
    const duration =
      draft.type === 'video' ? Math.max(1, f?.seconds ? Math.round(f.seconds / 60) : Number(draft.minutes) || 1)
        : draft.type === 'article' ? Math.max(1, (f?.pages ?? 1) * MINUTES_PER_PAGE)
          : draft.type === 'live' ? LIVE_MINUTES : QUIZ_MINUTES;
    const data: Omit<Session, 'id'> = {
      title: draft.title.trim(), type: draft.type, duration, freePreview: draft.freePreview,
      ...(f ? { file: f } : {}),
      ...(draft.type === 'live' ? { startsAt: `${draft.date}T${draft.time}` } : {}),
    };
    const keep = pickedFile.current && f && pickedFile.current.name === f.name ? pickedFile.current : null;
    if (editing) {
      updateSession(course.id, editing, data);
      if (keep) void saveMedia(editing, keep);
      toast.show({ tone: 'success', message: `“${data.title}” updated` });
    } else {
      const sid = addSession(course.id, data);
      if (keep) void saveMedia(sid, keep);
      // The form stays open for the next session; the toast also offers the next step (Sani 2026-12-06).
      toast.show({ tone: 'success', message: `Session ${count + 1} added. Add another or review and publish below.`, actionLabel: 'Review', onAction: () => goTo('preview'), duration: 6000 });
    }
    update({}); // trigger autosave indicator
    resetForm();
    setEditing(null);
    titleRef.current?.focus();
  };

  const onEdit = (s: Session) => {
    setEditing(s.id);
    setSavedAs(null);
    setErrors({});
    setUpload({ state: 'idle' });
    setPreview(null);
    const [date = '', time = ''] = s.startsAt?.split('T') ?? [];
    setDraft({ title: s.title, type: s.type, freePreview: s.freePreview, file: s.file ?? null, date, time, minutes: s.file && !s.file.seconds ? String(s.duration) : '' });
    if (s.file) mediaUrl(s.id).then((u) => { if (u && editingRef.current === s.id) { sharedUrl.current = u; setPreview(u); } });
    focusForm();
  };

  const onDelete = (s: Session, index: number) => {
    const before = course.sessions;
    removeSession(course.id, s.id);
    if (editing === s.id) { setEditing(null); resetForm(); }
    toast.show({
      tone: 'info',
      message: `Session ${index + 1} deleted`,
      actionLabel: 'Undo',
      onAction: () => updateCourse(course.id, { sessions: before }),
      duration: 6000,
    });
  };

  /** The "New session" form only appears once there is something to name: a file chosen or uploading, an upload error, an edit, a saved session, or a quiz/live session picked. */
  const formVisible = showTypes || !!editing || !!savedAs || !!draft.file || upload.state !== 'idle' || !hasContent(draft.type);

  return (
    <section id="section-sessions" className="editor-section" aria-label="Sessions">
      <Dialog
        open={upload.state === 'uploading' || !!doneModal}
        dismissible={false}
        title={doneModal && upload.state !== 'uploading' ? 'Video uploaded' : 'Uploading your file'}
        actions={upload.state === 'uploading' ? <Button fullWidth appearance="outlined" intent="neutral" onClick={cancelUpload}>Cancel upload</Button> : undefined}
      >
        {upload.state === 'uploading' ? (
          <div className="stack gap-md" role="status">
            <span className="file-item__name truncate">{upload.name}</span>
            <ProgressBar value={upload.progress} label={`Uploading ${upload.name}`} />
            <span className="file-item__meta">{formatBytes((upload.size * upload.progress) / 100)} of {formatBytes(upload.size)} · {upload.progress}%. Keep this page open.</span>
          </div>
        ) : doneModal ? (
          <div className="stack gap-md" role="status">
            <span className="file-item__status"><CircleCheck aria-hidden />Uploaded</span>
            <span className="file-item__name truncate">{doneModal.name}</span>
            <span className="file-item__meta">{doneModal.text}. Saving it as a session.</span>
          </div>
        ) : null}
      </Dialog>
      <input ref={pickRef} hidden type="file" tabIndex={-1} aria-hidden accept={`${SESSION_FILE_RULES.video.accept},${SESSION_FILE_RULES.article.accept}`} onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }} />
      <div className="wizard-grid">
        <Card
          title="Sessions"
          description={
            count === 0
              ? '0 sessions. Add at least 1 to publish.'
              : `${count} ${count === 1 ? 'session' : 'sessions'} · ${formatMinutes(totalMinutes(course))} total. Drag the handle to reorder.`
          }
        >
          {count === 0 ? (
            <EmptyState
              icon={<ListVideo />}
              title="No sessions yet"
              description="Start with a video. We fill in the title and save the session for you. One session is enough to publish."
              action={
                <>
                  <Button leadingIcon={<UploadIcon />} appearance="outlined" intent="neutral" onClick={pickFile}>Upload your first video</Button>
                  <Button appearance="ghost" intent="neutral" onClick={() => { setEditing(null); resetForm(); setShowTypes(true); }}>Add a quiz or live session instead</Button>
                </>
              }
            />
          ) : (
            <>
              <ol className="session-list" aria-label="Course sessions">
                {course.sessions.map((s, i) => (
                  <SessionRow
                    key={s.id}
                    session={s}
                    index={i}
                    total={count}
                    editable
                    selected={editing === s.id}
                    onEdit={() => onEdit(s)}
                    onDelete={() => onDelete(s, i)}
                    onTogglePreview={() => updateSession(course.id, s.id, { freePreview: !s.freePreview })}
                    onMove={(dir) => moveSession(course.id, s.id, dir)}
                    onReorder={(to) => reorderSession(course.id, s.id, to)}
                  />
                ))}
              </ol>
              <Button appearance="outlined" intent="neutral" leadingIcon={<UploadIcon />} fullWidth className="add-session" onClick={pickFile}>
                Upload another video
              </Button>
              {!formVisible && <Button type="button" appearance="ghost" intent="neutral" fullWidth onClick={() => { setEditing(null); resetForm(); setShowTypes(true); }}>Add a quiz or live session</Button>}
            </>
          )}
        </Card>

        {formVisible && <Card
          title={savedAs ? 'Session saved' : editing ? 'Edit session' : 'New session'}
          description={savedAs ? `Saved automatically as session ${savedAs}. Change anything and press Save changes, or add another.` : editing ? 'Update this lesson and save.' : hasContent(draft.type) ? 'Drop the file first. We fill in the title and save the session for you.' : 'Add a lesson to this course.'}
          as="aside"
        >
          <form id="session-form" className="stack gap-lg" onSubmit={(e) => { e.preventDefault(); onSave(); }} noValidate>
            {(showTypes || !hasContent(draft.type)) ? (
            <ChoiceGroup
              label="Session type"
              value={draft.type}
              options={SESSION_CHOICES}
              onChange={(v) => {
                const type = v as SessionType;
                // A video can't stay attached to an article (and the other way round)
                const keep = draft.file && ((type === 'video' && draft.file.kind === 'video') || (type === 'article' && draft.file.kind === 'pdf'));
                setDraft({ ...draft, type, ...(keep ? {} : { file: null }) });
                setUpload({ state: 'idle' });
                setErrors((x) => ({ title: x.title }));
              }}
            />
            ) : (
              <Button type="button" appearance="ghost" intent="neutral" onClick={() => setShowTypes(true)}>Add a quiz or live session instead</Button>
            )}
            {hasContent(draft.type) && (
              <div className="field">
                <span className="field__label" id="content-label">Session content</span>
                {draft.file && upload.state === 'idle' ? (
                  <>
                  <div className="file-item">
                    <span className="file-item__icon" aria-hidden>{draft.file.kind === 'video' ? <Video /> : <FileText />}</span>
                    <span className="file-item__text">
                      <span className="file-item__name truncate" title={draft.file.name}>{draft.file.name}</span>
                      <span className="file-item__status"><CircleCheck aria-hidden />Uploaded</span>
                      <span className="file-item__meta">
                        {draft.file.kind === 'video'
                          ? <><Clock aria-hidden /> {draft.file.seconds ? formatClock(draft.file.seconds) : 'Length unknown'} · {draft.file.name.split('.').pop()?.toUpperCase()} · {formatBytes(draft.file.size)}</>
                          : <>{draft.file.pages} {draft.file.pages === 1 ? 'page' : 'pages'} · {(draft.file.pages ?? 1) * MINUTES_PER_PAGE} min read · PDF · {formatBytes(draft.file.size)}</>}
                      </span>
                    </span>
                    <IconButton appearance="ghost" label={`Replace ${draft.file.name}`} icon={<RefreshCw />} onClick={() => fileRef.current?.click()} />
                    <IconButton appearance="ghost" label={`Remove ${draft.file.name}`} icon={<Trash2 />} onClick={removeFile} />
                  </div>
                  {preview && draft.file.kind === 'video' && (
                    <video className="file-preview" src={preview} controls preload="metadata" aria-label={`Preview of ${draft.file.name}`} />
                  )}
                  {preview && draft.file.kind === 'pdf' && (
                    <a className="link-aside file-preview__link" href={preview} target="_blank" rel="noreferrer">Open the PDF <ExternalLink aria-hidden /></a>
                  )}
                  </>
                ) : upload.state === 'uploading' ? (
                  <>
                  <div className="file-item file-item--uploading" role="status">
                    <span className="file-item__icon" aria-hidden><Loader2 className="save-indicator__spin" /></span>
                    <span className="file-item__text">
                      <span className="file-item__name truncate">Uploading {upload.name}</span>
                      <span className="file-item__meta">{formatBytes((upload.size * upload.progress) / 100)} of {formatBytes(upload.size)}</span>
                      <ProgressBar value={upload.progress} label={`Uploading ${upload.name}`} />
                    </span>
                    <IconButton appearance="ghost" label="Cancel upload" icon={<X />} onClick={cancelUpload} />
                  </div>
                  {preview && draft.type === 'video' && (
                    <video className="file-preview" src={preview} controls preload="metadata" aria-label={`Preview of ${upload.name}`} />
                  )}
                  </>
                ) : (
                  <label
                    className={['upload', 'upload--compact', drag && 'upload--drag', (upload.state === 'error' || errors.file) && 'upload--error'].filter(Boolean).join(' ')}
                    onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={onDrop}
                  >
                    {upload.state === 'error' ? (
                      <>
                        <TriangleAlert className="upload__icon" aria-hidden />
                        <span className="upload__title">Upload failed</span>
                        <span className="upload__hint" role="alert">{upload.reason}</span>
                        {upload.prototypeSwitch && sessionUpload === 'fails' && (
                          <span className="upload__hint">
                            This failure is simulated: “Session file upload: Fails” is on in the Demo panel.{' '}
                            <button type="button" className="upload__switch" onClick={(e) => { e.preventDefault(); setDemo('session.upload', 'normal'); setUpload({ state: 'idle' }); }}>Turn it off</button>
                          </span>
                        )}
                        <span className="upload__title">Try again</span>
                      </>
                    ) : (
                      <>
                        <UploadIcon className="upload__icon" aria-hidden />
                        <span className="upload__title">Drag a file here or <span className="upload__browse">choose a file</span></span>
                        <span className="upload__hint">{SESSION_FILE_RULES[draft.type].hint}. {draft.type === 'video' ? 'We read the length from the file.' : 'We count the pages to estimate reading time.'}</span>
                        {errors.file && <span className="upload__hint" role="alert">{errors.file}</span>}
                      </>
                    )}
                    <input
                      ref={dropRef}
                      className="upload__input"
                      type="file"
                      accept={`${SESSION_FILE_RULES.video.accept},${SESSION_FILE_RULES.article.accept}`}
                      aria-labelledby="content-label"
                      onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
                    />
                  </label>
                )}
                <input
                  ref={fileRef}
                  hidden
                  type="file"
                  accept={`${SESSION_FILE_RULES.video.accept},${SESSION_FILE_RULES.article.accept}`}
                  onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
                />
              </div>
            )}
            {(editing || !hasContent(draft.type) || draft.file || upload.state === 'uploading') && (
            <Input ref={titleRef} label="Session title" value={draft.title} onChange={(v) => { setDraft({ ...draft, title: v }); if (v.trim()) setErrors((x) => ({ ...x, title: undefined })); }} placeholder="e.g. Color in interfaces" helper={!editing && hasContent(draft.type) && (draft.file || upload.state === 'uploading') ? 'Filled in from the file name. Change it any time.' : undefined} error={errors.title} required />
            )}
            {draft.type === 'live' && (
              <div className="field-row">
                <Input ref={dateRef} label="Date" type="date" value={draft.date} min={today()} onChange={(v) => setDraft({ ...draft, date: v })} leadingIcon={<Calendar />} error={errors.date} required />
                <Input ref={timeRef} label="Start time" type="time" value={draft.time} onChange={(v) => setDraft({ ...draft, time: v })} leadingIcon={<Clock />} error={errors.time} required />
              </div>
            )}
            {(editing || !hasContent(draft.type) || draft.file || upload.state === 'uploading') && (
            <Button type="submit" fullWidth disabled={upload.state === 'uploading'}>
              {editing ? 'Save changes' : hasContent(draft.type) ? 'Done' : 'Save session'}
            </Button>
            )}
            {editing && (
              <Button appearance="outlined" intent="neutral" fullWidth onClick={() => { setEditing(null); resetForm(); setErrors({}); }}>
                {savedAs ? 'Add another session' : 'Cancel editing'}
              </Button>
            )}
          </form>
        </Card>}
      </div>
    </section>
  );
}
