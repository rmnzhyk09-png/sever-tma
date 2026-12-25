import { Heart, Home, LayoutGrid, ShoppingBag, User, type LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../lib/store';

type Tab = { to: string; label: string; icon: LucideIcon };

const TABS: Tab[] = [
  { to: '/', label: 'Главная', icon: Home },
  { to: '/catalog', label: 'Каталог', icon: LayoutGrid },
  { to: '/favorites', label: 'Избранное', icon: Heart },
  { to: '/cart', label: 'Корзина', icon: ShoppingBag },
  { to: '/profile', label: 'Профиль', icon: User },
];

export function BottomNav() {
  const location = useLocation();
  const { cartCount } = useStore();

  if (!TABS.some((tab) => tab.to === location.pathname)) return null;

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-white/95 backdrop-blur-md"
      style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}
    >
      <div className="grid grid-cols-5 px-2 pt-1.5">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to} className="group flex flex-col items-center gap-1 py-1">
              <span
                className={`relative grid h-8 w-12 place-items-center rounded-full transition ${
                  active ? 'bg-clay text-ink' : 'text-ink-muted group-active:bg-paper'
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.4 : 1.9} />
                {to === '/cart' && cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-ink px-1 text-[9px] font-extrabold leading-none text-clay ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </span>
              <span className={`text-[10px] font-semibold ${active ? 'text-ink' : 'text-ink-muted'}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
