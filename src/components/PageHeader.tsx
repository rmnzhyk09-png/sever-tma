import type { ReactNode } from 'react';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBackButton } from '../lib/telegram';
import { useStore } from '../lib/store';

type PageHeaderProps = {
  title: string;
  fallback?: string;
  right?: ReactNode;
};

export function PageHeader({ title, fallback = '/', right }: PageHeaderProps) {
  const navigate = useNavigate();
  const historyState = window.history.state as { idx?: number } | null;
  const canGoBack = (historyState?.idx ?? 0) > 0;

  const goBack = () => {
    if (canGoBack) navigate(-1);
    else navigate(fallback, { replace: true });
  };

  useBackButton(true, goBack);

  return (
    <header className="bg-ink text-white">
      <div className="flex h-[58px] items-center gap-2.5 px-4">
        <button
          type="button"
          onClick={goBack}
          aria-label="Назад"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 transition active:scale-95"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="min-w-0 flex-1 truncate font-grot text-[17px] font-semibold tracking-tight">{title}</h1>
        {right}
      </div>
    </header>
  );
}

export function HeaderCartButton() {
  const navigate = useNavigate();
  const { cartCount } = useStore();

  return (
    <button
      type="button"
      onClick={() => navigate('/cart')}
      aria-label="Перейти в корзину"
      className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition active:scale-95"
    >
      <ShoppingBag size={18} />
      {cartCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-clay px-1 text-[9px] font-extrabold leading-none text-ink ring-2 ring-ink">
          {cartCount}
        </span>
      )}
    </button>
  );
}
