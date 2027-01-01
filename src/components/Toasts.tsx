import { Check, X } from 'lucide-react';
import { useApp } from '../store/AppStore';
import { useI18n } from '../i18n';

export function Toasts() {
  const { toasts, chiudiToast } = useApp();
  const { t } = useI18n();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[130] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:end-5 sm:items-end xl:bottom-5"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex max-w-sm animate-fade-up items-center gap-3 rounded-2xl border border-line bg-ink px-4 py-3 text-sm font-medium text-paper shadow-lift"
          role="status"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brass text-white dark:text-[#1c1813]">
            <Check className="h-3 w-3" aria-hidden="true" />
          </span>
          <span className="leading-snug">{toast.testo}</span>
          <button
            type="button"
            onClick={() => chiudiToast(toast.id)}
            className="ms-1 rounded-full p-1 text-paper/70 transition hover:bg-paper/10 hover:text-paper"
            aria-label={t('toast.chiudi')}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
