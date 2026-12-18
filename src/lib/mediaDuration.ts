/**
 * Reads lesson length from the uploaded file so the instructor doesn't have to type it
 * (UX review: "why do I have to enter the duration here?").
 * Video: the file's own metadata. PDF: page count × reading time. Returns seconds / pages, or null if unknown.
 */
export function videoSeconds(file: File, timeoutMs = 5000): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const done = (value: number | null) => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      video.removeAttribute('src');
      resolve(value);
    };
    const timer = window.setTimeout(() => done(null), timeoutMs);
    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => done(Number.isFinite(video.duration) && video.duration > 0 ? Math.round(video.duration) : null);
    video.onerror = () => done(null);
    video.src = url;
  });
}

export async function pdfPages(file: File): Promise<number | null> {
  try {
    // Page objects are plain text in most PDFs; the first 32 MB is enough for a lesson handout.
    const text = await file.slice(0, 32 * 1024 * 1024).text();
    const pages = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
    return pages > 0 ? pages : null;
  } catch {
    return null;
  }
}

/** A small still from a video (about a second in), as a JPEG data URL for session lists; null if the browser can't decode it. */
export function videoThumb(file: File, timeoutMs = 6000): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const done = (value: string | null) => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      video.removeAttribute('src');
      resolve(value);
    };
    const timer = window.setTimeout(() => done(null), timeoutMs);
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.onloadedmetadata = () => { video.currentTime = Math.min(1, (video.duration || 2) / 2); };
    video.onseeked = () => {
      try {
        const w = 320;
        const h = Math.round((w * (video.videoHeight || 9)) / (video.videoWidth || 16));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d')?.drawImage(video, 0, 0, w, h);
        done(canvas.toDataURL('image/jpeg', 0.7));
      } catch { done(null); }
    };
    video.onerror = () => done(null);
    video.src = url;
  });
}
