import { useEffect, useRef, useState } from 'react';
import Icon from './icons.jsx';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

// Screenshot tab: drag-and-drop / file picker, client-side validation,
// image preview, in-browser OCR (tesseract.js, tam+sin+eng, lazy-loaded),
// and an editable textarea so the user reviews/corrects the extracted
// text before analysis (FR03).
export default function ScreenshotUpload({
  t,
  extractedText,
  onExtractedTextChange,
  onAnalyze,
  onClear,
  analyzing,
  resetSignal,
}) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileError, setFileError] = useState('');
  const [ocrError, setOcrError] = useState('');
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  // Guards against a stale OCR run (or a Clear) overwriting newer state.
  const runIdRef = useRef(0);

  // Parent Clear (FR10) bumps resetSignal: drop preview and OCR state too.
  useEffect(() => {
    if (resetSignal === 0) return;
    runIdRef.current += 1;
    setPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return null;
    });
    setFileError('');
    setOcrError('');
    setOcrRunning(false);
    setOcrProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [resetSignal]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  async function handleFile(file) {
    if (!file) return;
    setFileError('');
    setOcrError('');

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setFileError(t.invalidFileType);
      return;
    }
    if (file.size > MAX_BYTES) {
      setFileError(t.fileTooLarge);
      return;
    }

    const runId = ++runIdRef.current;
    setPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
    onExtractedTextChange('');
    setOcrRunning(true);
    setOcrProgress(0);

    try {
      // Lazy-load tesseract.js so it stays out of the initial bundle.
      // Note: on first use it downloads tam+sin+eng language data from a CDN;
      // the service worker caches it for later offline screenshot OCR.
      const { default: Tesseract } = await import('tesseract.js');
      const { data } = await Tesseract.recognize(file, 'tam+sin+eng', {
        logger: (message) => {
          if (
            runIdRef.current === runId &&
            message.status === 'recognizing text'
          ) {
            setOcrProgress(Math.round((message.progress ?? 0) * 100));
          }
        },
      });
      if (runIdRef.current !== runId) return;
      const text = (data.text ?? '').trim();
      if (!text) {
        setOcrError(t.ocrNoText);
      } else {
        onExtractedTextChange(text);
      }
    } catch {
      if (runIdRef.current === runId) setOcrError(t.ocrFailed);
    } finally {
      if (runIdRef.current === runId) setOcrRunning(false);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragOver(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={t.dropZoneText}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`group cursor-pointer rounded-3xl border border-dashed p-10 text-center transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40 ${
          dragOver
            ? 'border-blue-500 bg-blue-50 shadow-sm dark:bg-blue-500/10'
            : 'border-slate-300 hover:border-blue-400 dark:border-white/20 dark:hover:border-blue-400/60'
        }`}
      >
        <span className="icon-tile mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl p-0">
          <Icon name="image" className="h-8 w-8" />
        </span>
        <p className="font-bold tracking-tight text-slate-900 dark:text-white">{t.dropZoneText}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.dropZoneHint}</p>
        <span className="btn-soft mt-4">
          <Icon name="download" className="h-5 w-5 rotate-180" />
          {t.chooseFile}
        </span>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        aria-label={t.chooseFile}
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      {fileError && (
        <p role="alert" className="mt-3 font-medium text-red-700 dark:text-red-300">
          {fileError}
        </p>
      )}

      {previewUrl && (
        <img
          src={previewUrl}
          alt={t.imagePreviewAlt}
          className="mt-5 max-h-80 w-auto max-w-full rounded-2xl object-contain shadow-sm ring-1 ring-slate-200 dark:shadow-none dark:ring-white/10"
        />
      )}

      {ocrRunning && (
        <div className="mt-4" aria-live="polite">
          <p className="font-medium text-slate-900 dark:text-white">
            {t.ocrRunning} {ocrProgress}%
          </p>
          <div
            role="progressbar"
            aria-label={t.ocrProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={ocrProgress}
            className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200/90 shadow-inner dark:bg-white/10"
          >
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-300"
              style={{ width: `${ocrProgress}%` }}
            />
          </div>
        </div>
      )}

      {ocrError && (
        <p role="alert" className="mt-3 font-medium text-red-700 dark:text-red-300">
          {ocrError}
        </p>
      )}

      <div className="mt-4">
        <label
          htmlFor="extracted-text"
          className="mb-2 block font-bold tracking-tight text-slate-900 dark:text-white"
        >
          {t.extractedLabel}
        </label>
        <textarea
          id="extracted-text"
          value={extractedText}
          onChange={(event) => onExtractedTextChange(event.target.value)}
          placeholder={t.extractedPlaceholder}
          rows={6}
          className="field"
        />
        <p className="mt-1.5 text-right text-sm tabular-nums text-slate-500 dark:text-slate-400">
          {extractedText.length} {t.characters}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onAnalyze(extractedText)}
          disabled={analyzing || ocrRunning}
          className="btn-primary flex-1 sm:flex-none sm:px-8"
        >
          <Icon name="shieldCheck" className="h-5 w-5" />
          {analyzing ? t.analyzing : t.analyze}
        </button>
        <button type="button" onClick={onClear} className="btn-ghost">
          {t.clear}
        </button>
      </div>
    </div>
  );
}
