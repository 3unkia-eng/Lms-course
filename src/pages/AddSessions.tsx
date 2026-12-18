import { useEffect, useRef, useState, type DragEvent } from 'react';
import { CircleCheck, NotebookPen, Radio, ExternalLink, Replace, FileText, Loader2, TriangleAlert, Upload as UploadIcon, X } from 'lucide-react';
import { Calendar, Clock, Plus, Trash2, Video } from '../components/icons';
import { Button, Card, Dialog, ChoiceGroup, IconButton, Input, ProgressBar, Toggle } from '../components/core';
import { mediaUrl, saveMedia } from '../data/media';
import { useStore } from '../data/store';
import { type QuizQuestion, type Session, type SessionFile, type SessionType } from '../data/types';
import { LIVE_MINUTES, MINUTES_PER_PAGE, QUIZ_MINUTES, SESSION_FILE_MAX_GB, SESSION_FILE_RULES, formatBytes, formatClock, formatMinutes, totalMinutes } from '../data/rules';
import { pdfPages, videoSeconds, videoThumb } from '../lib/mediaDuration';
import { usePrototype, wait } from '../data/prototype';
import { useDemoActions, useDemoControl, failOption } from '../data/demo';
import { useToast } from '../app/toast';
import { SESSION_EVENTS } from '../data/sessionEvents';
import { useWizard } from '../features/wizard/useWizard';
import './pages.css';

/**
 * No duration field (UX review 2026-12-03): the length comes from the content itself.
 * Video → read from the file; Article → PDF pages × reading time; Live → date + start time; Quiz → estimate.
 */
/** `minutes` is only asked for when the browser can't read a video's length (e.g. some HEVC .mov files) */
type Draft = { title: string; type: SessionType; freePreview: boolean; file: SessionFile | null; date: string; time: string; minutes: string; questions: QuizQuestion[] };
const blankQuestion = (): QuizQuestion => ({ text: '', options: ['', '', ''], correct: 0 });
const EMPTY: Draft = { title: '', type: 'video', freePreview: false, file: null, date: '', time: '', minutes: '', questions: [blankQuestion()] };
type Upload = { state: 'idle' } | { state: 'uploading'; name: string; size: number; progress: number } | { state: 'error'; reason: string; prototypeSwitch?: boolean };
type Field = 'title' | 'file' | 'date' | 'time' | 'minutes' | 'questions';
/** Video or PDF, judged by MIME type first and extension second (Mac files can have an empty type or an upper-case extension) */
function fileKind(file: File): 'video' | 'pdf' | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (file.type.startsWith('video/') || (SESSION_FILE_RULES.video.exts as readonly string[]).includes(ext)) return 'video';
  if (file.type === 'application/pdf' || ext === 'pdf') return 'pdf';
  return null;
}
const hasContent = (t: SessionType): t is 'video' | 'article' => t === 'video' || t === 'article';
/** Drops empty answers and keeps `correct` pointing at the same answer */
function cleanQuestions(qs: QuizQuestion[]): QuizQuestion[] {
  return qs.map((q) => {
    const keep = q.options.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o);
    return { text: q.text.trim(), options: keep.map((x) => x.o), correct: Math.max(0, keep.findIndex((x) => x.i === q.correct)) };
  });
}
const today = () => new Date().toISOString().slice(0, 10);

/** 05 · Add Sessions, step 3 (Figma 252:2712) + Empty / Session expired states */
const SESSION_CHOICES = [
  { value: 'video' as const, title: 'Video', description: 'Recorded lesson', icon: <Video /> },
  { value: 'article' as const, title: 'Article', description: 'Read and learn', icon: <FileText /> },
  { value: 'quiz' as const, title: 'Quiz', description: 'Test knowledge', icon: <NotebookPen /> },
  { value: 'live' as const, title: 'Live session', description: 'Teach in real time', icon: <Radio /> },
];

export default function AddSessions() {
  const [showTypes, setShowTypes] = useState(false);
  /** Figma Modal "Add session": opens for Video and Article, holds the file, the upload progress and the title */
  const [modal, setModal] = useState(false);
  const [removingFile, setRemovingFile] = useState(false);
  const modalRef = useRef(false);
  const { course, update, goTo } = useWizard('sessions');
  const { addSession, updateSession } = useStore();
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
  modalRef.current = modal;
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

  /** Edit / delete come from the Curriculum card (sessions are listed once, there) */
  const onEditRef = useRef<(id: string) => void>(() => {});
  const onDeletedRef = useRef<(id: string) => void>(() => {});
  useEffect(() => {
    const edit = (e: Event) => onEditRef.current((e as CustomEvent<string>).detail);
    const del = (e: Event) => onDeletedRef.current((e as CustomEvent<string>).detail);
    window.addEventListener(SESSION_EVENTS.edit, edit);
    window.addEventListener(SESSION_EVENTS.deleted, del);
    return () => { window.removeEventListener(SESSION_EVENTS.edit, edit); window.removeEventListener(SESSION_EVENTS.deleted, del); };
  }, []);

  if (!course) return null;

  const count = course.sessions.length;
  const resetForm = () => { setModal(false); setShowTypes(false); uploadRun.current++; pickedFile.current = null; setDraft(EMPTY); setUpload({ state: 'idle' }); setPreview(null); setSavedAs(null); };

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
    const thumbing = kind === 'video' ? videoThumb(file) : Promise.resolve(null);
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
    const thumb = await thumbing;
    if (!alive.current) return;
    // A PDF whose pages can't be counted is estimated from its size (about 60 KB per page).
    const pageCount = kind === 'pdf' ? measured ?? Math.max(1, Math.round(file.size / (60 * 1024))) : undefined;
    if (run !== uploadRun.current) return;
    setUpload({ state: 'idle' });
    setDraft((d) => ({
      ...d,
      title: d.title || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, (ch) => ch.toUpperCase()),
      minutes: '',
      file: { name: file.name, size: file.size, kind, ...(kind === 'video' ? (measured ? { seconds: measured } : {}) : { pages: pageCount }), ...(thumb ? { thumb } : {}) },
    }));
    pickedFile.current = file;
    setErrors((e) => ({ ...e, file: undefined, title: undefined }));
    // In the Add session modal the instructor reads the result and presses Done; a replaced file (edit form) says it in a toast.
    if (modalRef.current) return;
    toast.show({ tone: 'success', message: kind === 'video' ? (measured ? `Uploaded · ${formatClock(measured)} long` : 'Uploaded. Add the length below, this browser couldn’t read it.') : `Uploaded · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}, about ${pageCount! * MINUTES_PER_PAGE} min read` });
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files?.[0]); };
  const removeFile = () => { pickedFile.current = null; setDraft((d) => ({ ...d, file: null })); setPreview(null); };
  const cancelUpload = () => { uploadRun.current++; setUpload({ state: 'idle' }); setPreview(null); toast.show({ tone: 'info', message: 'Upload cancelled.' }); };
  /** Choosing a type only selects it (Figma Choice card · selected). Quiz and Live open the New session form at once. */
  const pickType = (v: string) => {
    const type = v as SessionType;
    setEditing(null); resetForm();
    setDraft((d) => ({ ...d, type }));
    if (!hasContent(type)) { setShowTypes(true); setTimeout(() => titleRef.current?.focus(), 50); }
  };
  /** Video and Article: open the Add session modal (drop the file first, the title follows from its name). Quiz and Live: the form. */
  const addNew = () => {
    const type = draft.type;
    setEditing(null); resetForm();
    setDraft((d) => ({ ...d, type }));
    if (hasContent(type)) setModal(true);
    else { setShowTypes(true); setTimeout(() => titleRef.current?.focus(), 50); }
  };
  const typeChooser = (
    <ChoiceGroup label="What do you want to add?" value={draft.type} options={SESSION_CHOICES} onChange={pickType} />
  );
  const ADD_LABEL: Record<SessionType, string> = { video: 'Upload new video', article: 'Upload new article (PDF)', quiz: 'Add quiz', live: 'Schedule live session' };
  const focusForm = () => {
    titleRef.current?.focus();
    titleRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  const onSave = (): boolean => {
    // F3: a title, plus the content (video/PDF) or, for live sessions, when it starts
    const e: typeof errors = {};
    if (!draft.title.trim()) e.title = 'Give the session a title';
    if (hasContent(draft.type) && !draft.file) e.file = draft.type === 'video' ? 'Upload the video for this session' : 'Upload the PDF for this session';
    if (draft.type === 'live') {
      if (!draft.date) e.date = 'Pick a date';
      else if (draft.date < today()) e.date = 'Pick today or a later date';
      if (!draft.time) e.time = 'Pick a start time';
    }
    if (draft.type === 'quiz') {
      const bad = draft.questions.findIndex((q) => !q.text.trim() || q.options.filter((o) => o.trim()).length < 2 || !q.options[q.correct]?.trim());
      if (draft.questions.length === 0) e.questions = 'Add at least one question';
      else if (bad >= 0) e.questions = `Question ${bad + 1} needs a question, at least two answers and a right answer`;
    }
    setErrors(e);
    if (e.questions && !e.title) { document.getElementById('quiz-builder')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; }
    if (e.title) { titleRef.current?.focus(); return false; }
    if (e.file) { dropRef.current?.focus(); return false; }
    if (e.date) { dateRef.current?.focus(); return false; }
    if (e.time) { timeRef.current?.focus(); return false; }
    const f = hasContent(draft.type) ? draft.file! : undefined;
    const duration =
      draft.type === 'video' ? Math.max(1, f?.seconds ? Math.round(f.seconds / 60) : Number(draft.minutes) || 1)
        : draft.type === 'article' ? Math.max(1, (f?.pages ?? 1) * MINUTES_PER_PAGE)
          : draft.type === 'live' ? LIVE_MINUTES : Math.max(QUIZ_MINUTES, draft.questions.length);
    const data: Omit<Session, 'id'> = {
      title: draft.title.trim(), type: draft.type, duration, freePreview: draft.freePreview,
      ...(f ? { file: f } : {}),
      ...(draft.type === 'live' ? { startsAt: `${draft.date}T${draft.time}` } : {}),
      ...(draft.type === 'quiz' ? { questions: cleanQuestions(draft.questions) } : {}),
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
      toast.show({ tone: 'success', message: `Session ${count + 1} added. Add another or review and publish below.`, actionLabel: 'Review', onAction: () => goTo('preview'), duration: 4500 });
    }
    update({}); // trigger autosave indicator
    const keepType = draft.type;
    resetForm();
    // The chosen type stays selected, so the card and the button below it always agree (Quiz → "Add quiz").
    setDraft({ ...EMPTY, type: keepType, questions: [blankQuestion()] });
    setEditing(null);
    return true;
  };

  /** Done in the modal saves the session, closes the modal and brings the new session into view */
  const onModalDone = () => {
    if (upload.state === 'uploading') return;
    if (!onSave()) return;
    window.setTimeout(() => document.querySelector('#section-preview .session-list > :last-child')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
  };
  const onModalCancel = () => { uploadRun.current++; pickedFile.current = null; resetForm(); setEditing(null); setErrors({}); };

  const onEdit = (s: Session) => {
    setEditing(s.id);
    setSavedAs(null);
    setErrors({});
    setUpload({ state: 'idle' });
    setPreview(null);
    const [date = '', time = ''] = s.startsAt?.split('T') ?? [];
    setDraft({ title: s.title, type: s.type, freePreview: s.freePreview, file: s.file ?? null, date, time, minutes: s.file && !s.file.seconds ? String(s.duration) : '', questions: s.questions?.length ? s.questions.map((q) => ({ ...q, options: [...q.options] })) : [blankQuestion()] });
    if (s.file) mediaUrl(s.id).then((u) => { if (u && editingRef.current === s.id) { sharedUrl.current = u; setPreview(u); } });
    focusForm();
  };

  /** The "New session" form only appears once there is something to name: a file chosen or uploading, an upload error, an edit, a saved session, or a quiz/live session picked. */
  onEditRef.current = (id) => { const found = course.sessions.find((x) => x.id === id); if (found) onEdit(found); };
  onDeletedRef.current = (id) => { if (editingRef.current === id) { setEditing(null); resetForm(); } };
  const formVisible = showTypes || !!editing || !!savedAs;

  const contentBlock = (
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
            <IconButton appearance="ghost" label={`Replace ${draft.file.name}`} icon={<Replace />} onClick={() => fileRef.current?.click()} />
            <IconButton appearance="ghost" label={`Remove ${draft.file.name}`} icon={<Trash2 />} onClick={() => setRemovingFile(true)} />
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
                <span className="upload__title">Click to upload or drag and drop a file</span>
                <span className="upload__hint">MP4, MOV or PDF · max {SESSION_FILE_MAX_GB} GB</span>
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
  );

  return (
    <section id="section-sessions" className="editor-section" aria-label="Sessions">
      <Dialog
        form
        open={modal}
        dismissible={upload.state !== 'uploading'}
        title="Add session"
        description={`Drop ${draft.file ? `the ${draft.file.kind === 'pdf' ? 'PDF' : 'video'}` : 'a video or a PDF'} first. We fill in the title and length, and save the session for you.`}
        onClose={onModalCancel}
        actions={
          <>
            <Button appearance="outlined" intent="neutral" onClick={onModalCancel}>Cancel</Button>
            <Button disabled={!draft.file || upload.state === 'uploading'} onClick={onModalDone}>Done</Button>
          </>
        }
      >
        {modal && (
          <div className="stack gap-lg">
            {hasContent(draft.type) && contentBlock}
            <Input ref={titleRef} label="Session title" value={draft.title} onChange={(v) => { setDraft({ ...draft, title: v }); if (v.trim()) setErrors((x) => ({ ...x, title: undefined })); }} placeholder="e.g. Color in interfaces" error={errors.title} required />
            {!draft.file && upload.state !== 'uploading' && <p className="setting-row__hint" role="status">Done turns on once a file is added.</p>}
          </div>
        )}
      </Dialog>
      <Dialog
        open={removingFile}
        title={`Remove “${draft.file?.name ?? 'file'}”?`}
        onClose={() => setRemovingFile(false)}
        actions={
          <>
            <Button fullWidth intent="danger" onClick={() => { removeFile(); setRemovingFile(false); }}>Remove file</Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setRemovingFile(false)}>Cancel</Button>
          </>
        }
      >
        The session keeps its title, but you will need to upload a file again before saving.
      </Dialog>
      <div className="wizard-grid">
        <Card title="Sessions" description={count > 0 ? `${count} ${count === 1 ? 'session' : 'sessions'} · ${formatMinutes(totalMinutes(course))} total. They are listed under Curriculum below.` : undefined}>
          {typeChooser}
          <Button appearance="outlined" intent="neutral" leadingIcon={<Plus />} fullWidth className="add-session" onClick={addNew}>{ADD_LABEL[draft.type]}</Button>
        </Card>

        {formVisible && <Card
          title={savedAs ? 'Session saved' : editing ? 'Edit session' : 'New session'}
          description={savedAs ? `Saved automatically as session ${savedAs}. Change anything and press Save changes, or add another.` : editing ? 'Update this lesson and save.' : hasContent(draft.type) ? 'Drop the file first. We fill in the title and save the session for you.' : 'Add a lesson to this course.'}
          as="aside"
        >
          <form id="session-form" className="stack gap-lg" onSubmit={(e) => { e.preventDefault(); onSave(); }} noValidate>
            {hasContent(draft.type) && contentBlock}
            {(editing || !hasContent(draft.type) || draft.file || upload.state === 'uploading') && (
            <Input ref={titleRef} label="Session title" value={draft.title} onChange={(v) => { setDraft({ ...draft, title: v }); if (v.trim()) setErrors((x) => ({ ...x, title: undefined })); }} placeholder="e.g. Color in interfaces" helper={!editing && hasContent(draft.type) && (draft.file || upload.state === 'uploading') ? 'Filled in from the file name. Change it any time.' : undefined} error={errors.title} required />
            )}
            {draft.type === 'quiz' && (
              <div className="quiz-builder" id="quiz-builder">
                <span className="field__label">Questions</span>
                {draft.questions.map((q, qi) => {
                  const setQ = (next: QuizQuestion) => { setDraft((d) => ({ ...d, questions: d.questions.map((x, i) => (i === qi ? next : x)) })); setErrors((x) => ({ ...x, questions: undefined })); };
                  return (
                    <fieldset key={qi} className="quiz-builder__question">
                      <legend className="visually-hidden">Question {qi + 1}</legend>
                      <div className="quiz-builder__row">
                        <Input className="quiz-builder__grow" label={`Question ${qi + 1}`} value={q.text} onChange={(v) => setQ({ ...q, text: v })} placeholder="e.g. What does a design token store?" />
                        {draft.questions.length > 1 && <IconButton appearance="ghost" label={`Remove question ${qi + 1}`} icon={<Trash2 />} onClick={() => setDraft((d) => ({ ...d, questions: d.questions.filter((_, i) => i !== qi) }))} />}
                      </div>
                      {q.options.map((o, oi) => (
                        <div key={oi} className="quiz-builder__row quiz-builder__answer">
                          <input type="radio" className="quiz-builder__radio" name={`correct-${qi}`} checked={q.correct === oi} onChange={() => setQ({ ...q, correct: oi })} aria-label={`Mark answer ${oi + 1} of question ${qi + 1} as the right one`} />
                          <Input className="quiz-builder__grow" label={`Answer ${oi + 1} of question ${qi + 1}`} hideLabel value={o} onChange={(v) => setQ({ ...q, options: q.options.map((x, i) => (i === oi ? v : x)) })} placeholder={`Answer ${oi + 1}${q.correct === oi ? ' (right answer)' : ''}`} />
                          {q.options.length > 2 && <IconButton appearance="ghost" label={`Remove answer ${oi + 1} of question ${qi + 1}`} icon={<X />} onClick={() => setQ({ ...q, options: q.options.filter((_, i) => i !== oi), correct: q.correct === oi ? 0 : q.correct > oi ? q.correct - 1 : q.correct })} />}
                        </div>
                      ))}
                      {q.options.length < 4 && <Button size="sm" appearance="ghost" intent="neutral" leadingIcon={<Plus />} onClick={() => setQ({ ...q, options: [...q.options, ''] })}>Add answer</Button>}
                    </fieldset>
                  );
                })}
                <Button appearance="outlined" intent="neutral" leadingIcon={<Plus />} onClick={() => setDraft((d) => ({ ...d, questions: [...d.questions, blankQuestion()] }))}>Add question</Button>
                <p className="setting-row__hint">Pick the round button next to the right answer.</p>
                {errors.questions && <p className="quiz-builder__error" role="alert">{errors.questions}</p>}
              </div>
            )}
            {draft.type === 'live' && (
              <div className="field-row">
                <Input ref={dateRef} label="Date" type="date" value={draft.date} min={today()} onChange={(v) => setDraft({ ...draft, date: v })} leadingIcon={<Calendar />} error={errors.date} required />
                <Input ref={timeRef} label="Start time" type="time" value={draft.time} onChange={(v) => setDraft({ ...draft, time: v })} leadingIcon={<Clock />} error={errors.time} required />
              </div>
            )}
            {(editing || !hasContent(draft.type)) && (
              <div className="setting-row">
                <div className="setting-row__text">
                  <span className="setting-row__title">Free preview</span>
                  <span className="setting-row__hint" id="preview-hint">Anyone can watch this session before enrolling</span>
                </div>
                <Toggle label="Free preview" describedBy="preview-hint" checked={draft.freePreview} onChange={(v) => setDraft({ ...draft, freePreview: v })} />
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
