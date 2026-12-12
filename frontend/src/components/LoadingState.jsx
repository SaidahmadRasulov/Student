import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Ma’lumotlar yuklanmoqda...' }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-10 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}
