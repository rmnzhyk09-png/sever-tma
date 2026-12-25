import { useStore } from '../lib/store';

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed bottom-[96px] left-1/2 z-[70] flex w-full max-w-[430px] -translate-x-1/2 justify-center px-4">
      <div className="animate-fade-in flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[12px] font-semibold text-white shadow-lift">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
        {toast}
      </div>
    </div>
  );
}
