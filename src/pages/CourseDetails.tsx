import { useRef, useState, type DragEvent } from 'react';
import { Loader2, TriangleAlert } from 'lucide-react';
import { ImageUp, Layers } from '../components/icons';
import { CoverArt, coverImage } from '../components/composite/CourseCard/CourseCover';
import { coverToDataUrl } from '../lib/coverImage';
import { Button, Card, Input, ListInput, Toggle } from '../components/core';
import { wait } from '../data/prototype';
import { useDemoControl, failOption } from '../data/demo';
import { COVER_MAX_MB, COVER_TYPES, DESCRIPTION_MAX, validateDetails } from '../data/rules';
import { useWizard } from '../features/wizard/useWizard';
import './pages.css';

type Upload = { state: 'idle' } | { state: 'uploading'; name: string } | { state: 'error'; reason: string };

/** 04 · Course Details, step 2 (Figma 251:2638) + Upload failed / Offline states */
export default function CourseDetails({ showErrors = false }: { showErrors?: boolean }) {
  const { course, update, settings } = useWizard('details');
  const coverUpload = useDemoControl({ id: 'cover.upload', group: 'Course details', label: 'Cover upload', target: '#section-details', options: failOption('Fails (network error)') });
  const [upload, setUpload] = useState<Upload>({ state: 'idle' });
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);

  if (!course) return null;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    // F2 / U2: validate type and size, then "upload"
    if (!COVER_TYPES.includes(file.type)) {
      setUpload({ state: 'error', reason: `“${file.name}” isn’t a supported format. Use PNG, JPG or WebP.` });
      return;
    }
    if (file.size > COVER_MAX_MB * 1024 * 1024) {
      setUpload({ state: 'error', reason: `This file is ${(file.size / 1048576).toFixed(1)} MB. Covers can be up to ${COVER_MAX_MB} MB.` });
      return;
    }
    setUpload({ state: 'uploading', name: file.name });
    await wait(settings.latency + 400);
    if (coverUpload === 'fails' || settings.offline) {
      setUpload({ state: 'error', reason: settings.offline ? 'You’re offline. Connect to upload your cover.' : 'Check your connection and try again.' });
      return;
    }
    update({ cover: { fileName: file.name, url: await coverToDataUrl(file) } });
    setUpload({ state: 'idle' });
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  // Price is checked on every change in the one-page editor
  const priceMsg = validateDetails(course).price;

  return (
    <section id="section-details" className="editor-section" aria-label="Course details">
      <div className="wizard-grid">
        <Card title="Course details" description="Tell students what they will learn and why it matters.">
          <Input
            label="Description"
            multiline
            value={course.description}
            onChange={(v) => update({ description: v })}
            placeholder="What is this course about, and who is it for?"
            maxLength={DESCRIPTION_MAX}
          />
          <Input
            label="What students will learn"
            multiline
            value={course.outcomes}
            onChange={(v) => update({ outcomes: v })}
            placeholder="Build clean layouts with grids and spacing"
            helper="Add one outcome per line"
          />
          <ListInput variant="list" label="Requirements" value={course.requirements} onChange={(v) => update({ requirements: v })} placeholder="No prior design experience needed" helper="Press Enter to add each requirement" />
        </Card>

        <div className="wizard-aside">
          <Card title="Course cover" description="Shown on the course page and cards.">
            {course.cover && upload.state === 'idle' ? (
              <div className="upload-preview">
                {coverImage(course) ? (
                  <CoverArt src={coverImage(course)!} alt="Course cover preview" />
                ) : (
                  <div className="upload-preview__placeholder"><Layers aria-hidden /></div>
                )}
                <div className="upload-preview__bar">
                  <span className="upload-preview__name truncate" title={course.cover.fileName}>{course.cover.fileName}</span>
                  <Button appearance="outlined" intent="neutral" onClick={() => fileRef.current?.click()}>Replace</Button>
                  <Button appearance="outlined" intent="neutral" onClick={() => update({ cover: null })}>Remove</Button>
                </div>
              </div>
            ) : (
              <div
                className={[
                  'upload',
                  'upload--cover',
                  drag && 'upload--drag',
                  upload.state === 'error' && 'upload--error',
                  upload.state === 'uploading' && 'upload--busy',
                ].filter(Boolean).join(' ')}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
              >
                {upload.state === 'uploading' ? (
                  <>
                    <Loader2 className="upload__icon save-indicator__spin" aria-hidden />
                    <span className="upload__title" role="status">Uploading {upload.name}…</span>
                  </>
                ) : upload.state === 'error' ? (
                  <>
                    <TriangleAlert className="upload__icon" aria-hidden />
                    <span className="upload__title">Upload failed</span>
                    <span className="upload__hint" role="alert">{upload.reason}</span>
                    <span className="upload__title">Choose another file</span>
                  </>
                ) : (
                  <>
                    <ImageUp className="upload__icon" aria-hidden />
                    <span className="upload__title">Drag & drop or browse</span>
                    <span className="upload__hint">PNG or JPG, 1280×720, up to {COVER_MAX_MB} MB</span>
                  </>
                )}
                <input
                  className="upload__input"
                  type="file"
                  accept={COVER_TYPES.join(',')}
                  aria-label="Upload course cover"
                  disabled={upload.state === 'uploading'}
                  onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
                />
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              hidden
              accept={COVER_TYPES.join(',')}
              onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
            />
          </Card>

          <Card title="Pricing">
            <div className="setting-row">
              <div className="setting-row__text">
                <span className="setting-row__title" id="free-label">Free course</span>
                <span className="setting-row__hint" id="free-hint">Anyone can enroll at no cost</span>
              </div>
              <Toggle
                label="Free course"
                describedBy="free-hint"
                checked={course.isFree}
                onChange={(v) => { update({ isFree: v }); }}
              />
            </div>
            <Input
              ref={priceRef}
              label="Price"
              prefix="$"
              value={course.isFree ? '' : course.price}
              onChange={(v) => { update({ price: v.replace(/[^0-9.]/g, '') }); }}
              placeholder={course.isFree ? '0' : '49'}
              disabled={course.isFree}
              inputMode="decimal"
              error={showErrors ? priceMsg : undefined}
              helper={course.isFree ? 'Turn off Free course to set a price' : undefined}
            />
          </Card>
        </div>
      </div>
    </section>
  );
}
