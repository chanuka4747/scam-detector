import { useState } from 'react';
import { submitFeedback } from '../api.js';
import Icon, { StarIcon } from './icons.jsx';

// FR11: 1–5 star rating + optional comment, POSTed to /feedback.
export default function FeedbackForm({ t }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [validationError, setValidationError] = useState('');
  const [open, setOpen] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (rating < 1) {
      setValidationError(t.selectRating);
      return;
    }
    setValidationError('');
    setStatus('sending');
    try {
      const result = await submitFeedback(rating, comment.trim());
      if (result.localOnly) {
        setValidationError(t.feedbackUnavailable);
        setStatus('idle');
        return;
      }
      setStatus(result.queued ? 'queued' : 'done');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done' || status === 'queued') {
    return (
      <section aria-live="polite" className="animate-pop-in mt-10 flex items-center gap-3 font-medium text-green-800 dark:text-green-200">
        <Icon name="shieldCheck" className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
        <p>{status === 'queued' ? t.feedbackQueued : t.feedbackThanks}</p>
      </section>
    );
  }

  const shown = hovered || rating;

  if (!open) {
    return (
      <div className="mt-10">
        <button
          type="button"
          aria-expanded={false}
          onClick={() => setOpen(true)}
          className="min-h-[44px] rounded-full py-2 font-medium text-blue-700 underline-offset-4 transition hover:underline focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 dark:text-blue-300"
        >
          {t.feedbackQuestion}
        </button>
      </div>
    );
  }

  return (
    <section className="animate-fade-slide mt-10 border-t border-slate-200 pt-8 dark:border-white/10">
      <h3 className="section-title">{t.feedbackQuestion}</h3>
      <form onSubmit={handleSubmit} className="mt-5 space-y-6">
        <div>
          <span id="feedback-rating-label" className="sr-only">
            {t.feedbackRatingLabel}
          </span>
          <div
            role="radiogroup"
            aria-labelledby="feedback-rating-label"
            className="flex gap-1"
            onMouseLeave={() => setHovered(0)}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={t.starLabel(n)}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHovered(n)}
                onFocus={() => setHovered(n)}
                onBlur={() => setHovered(0)}
                className={`rounded-xl p-1 transition duration-150 hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40 ${
                  n <= shown
                    ? 'text-amber-400 drop-shadow-[0_2px_6px_rgb(245_158_11/0.45)]'
                    : 'text-slate-300 dark:text-slate-600'
                }`}
              >
                <StarIcon className="h-9 w-9" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="feedback-comment"
            className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200"
          >
            {t.feedbackCommentLabel}
          </label>
          <textarea
            id="feedback-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t.feedbackCommentPlaceholder}
            rows={3}
            className="field"
          />
        </div>

        {validationError && (
          <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">
            {validationError}
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">
            {t.feedbackError}
          </p>
        )}

        <button
          type="submit"
          disabled={status === 'sending'}
          className="btn-primary min-h-[48px] px-5 py-2.5"
        >
          {status === 'sending' ? t.submittingFeedback : t.submitFeedback}
        </button>
      </form>
    </section>
  );
}
