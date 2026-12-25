import type { LucideIcon } from 'lucide-react';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon: Icon, title, text, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-[22px] bg-white text-ink shadow-card">
        <Icon size={26} strokeWidth={1.7} />
      </div>
      <h3 className="mt-4 font-grot text-[18px] font-bold tracking-tight">{title}</h3>
      <p className="mt-1.5 max-w-[260px] text-[12.5px] leading-relaxed text-ink-muted">{text}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-full bg-ink px-5 py-2.5 text-[12px] font-bold text-white transition active:scale-95"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
