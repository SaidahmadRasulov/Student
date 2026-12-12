import { AlertTriangle, RefreshCw } from 'lucide-react';

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
        Ma’lumotlarni yuklab bo‘lmadi
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600">
        {message || 'Server bilan bog‘lanishda xatolik yuz berdi.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Qayta urinish</span>
        </button>
      )}
    </div>
  );
}
