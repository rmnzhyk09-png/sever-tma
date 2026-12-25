import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Code2,
  Heart,
  Info,
  Package,
  Shield,
  ShoppingBag,
  Smartphone,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Sheet } from '../components/Sheet';
import { TopHeader } from '../components/TopHeader';
import { api } from '../lib/api';
import { useStore } from '../lib/store';
import { openTelegramLinkSafe } from '../lib/telegram';

export function ProfilePage() {
  const navigate = useNavigate();
  const { session, favorites, cartCount, localOrders } = useStore();
  const [ordersCount, setOrdersCount] = useState(localOrders.length);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .myOrders()
      .then((response) => {
        if (!cancelled) setOrdersCount(response.orders.length);
      })
      .catch(() => {
        /* keep local count when the API is unavailable */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const user = session?.user;
  const fullName = user ? `${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}` : 'Гость';
  const initial = (user?.first_name || 'S').slice(0, 1).toUpperCase();
  const repoUrl = import.meta.env.VITE_REPO_URL;

  return (
    <div>
      <TopHeader />
      <main className="-mt-4 min-h-[78vh] rounded-t-[26px] bg-paper pb-28">
        <div className="px-4 pt-5">
          <section className="relative overflow-hidden rounded-[26px] bg-ink p-5 text-white">
            <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-clay/25 blur-2xl" />
            <div className="relative z-10 flex items-center gap-3.5">
              {user?.photo_url ? (
                <img
                  src={user.photo_url}
                  alt={fullName}
                  className="h-[64px] w-[64px] shrink-0 rounded-full object-cover ring-[3px] ring-clay"
                />
              ) : (
                <span className="grid h-[64px] w-[64px] shrink-0 place-items-center rounded-full bg-clay font-grot text-[26px] font-bold text-ink ring-[3px] ring-white/15">
                  {initial}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay">Профиль</div>
                <h1 className="mt-1 truncate font-display text-[24px] font-bold leading-tight tracking-[-0.01em]">{fullName}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-white/60">
                  {user?.username && <span>@{user.username}</span>}
                  {user?.id && <span>ID {user.id}</span>}
                </div>
              </div>
            </div>
            <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/85">
                <Smartphone size={11} className="text-clay" />
                {session?.demo ? 'Демо-режим' : 'Telegram Mini App'}
              </span>
              {session?.isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-clay px-2.5 py-1 text-[10px] font-extrabold text-ink">
                  <Shield size={11} />
                  Администратор
                </span>
              )}
            </div>
          </section>

          <section className="mt-3 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="rounded-[20px] border border-line bg-white px-2 py-3.5 text-center transition active:scale-[.97]"
            >
              <Package size={19} strokeWidth={1.8} className="mx-auto text-ink" />
              <div className="mt-1.5 font-grot text-[19px] font-bold leading-none text-ink">{ordersCount}</div>
              <div className="mt-1 text-[10px] font-semibold text-ink-muted">Заказы</div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/favorites')}
              className="rounded-[20px] border border-line bg-white px-2 py-3.5 text-center transition active:scale-[.97]"
            >
              <Heart size={19} strokeWidth={1.8} className="mx-auto text-ink" />
              <div className="mt-1.5 font-grot text-[19px] font-bold leading-none text-ink">{favorites.length}</div>
              <div className="mt-1 text-[10px] font-semibold text-ink-muted">Избранное</div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="rounded-[20px] border border-line bg-white px-2 py-3.5 text-center transition active:scale-[.97]"
            >
              <ShoppingBag size={19} strokeWidth={1.8} className="mx-auto text-ink" />
              <div className="mt-1.5 font-grot text-[19px] font-bold leading-none text-ink">{cartCount}</div>
              <div className="mt-1 text-[10px] font-semibold text-ink-muted">В корзине</div>
            </button>
          </section>

          {session?.isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="mt-4 flex w-full items-center gap-3 rounded-[22px] bg-clay p-4 text-left text-ink shadow-card transition active:scale-[.99]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[15px] bg-ink text-clay">
                <Shield size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-grot text-[15px] font-bold tracking-tight">Админ-панель</span>
                <span className="mt-0.5 block text-[11px] font-medium text-ink/65">Заказы, статусы и выручка</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-ink/60" />
            </button>
          )}

          <section className="mt-4 overflow-hidden rounded-[22px] border border-line bg-white">
            <MenuRow icon={Package} label="Мои заказы" hint="Статусы и состав" onClick={() => navigate('/orders')} />
            <MenuRow icon={Heart} label="Избранное" hint="Сохранённые вещи" onClick={() => navigate('/favorites')} />
            <MenuRow icon={ShoppingBag} label="Корзина" hint={cartCount > 0 ? `${cartCount} шт.` : 'Пусто'} onClick={() => navigate('/cart')} />
            <MenuRow
              icon={Info}
              label="О проекте"
              hint="Демо и стек"
              onClick={() => setAboutOpen(true)}
              last={!repoUrl}
            />
            {repoUrl && (
              <MenuRow
                icon={Code2}
                label="Исходный код"
                hint="GitHub"
                onClick={() => openTelegramLinkSafe(repoUrl)}
                last
              />
            )}
          </section>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[10.5px] font-medium text-ink-muted">
            <Sparkles size={12} className="text-clay-dark" />
            SEVER Mini App · демо-прототип
          </div>
        </div>
      </main>

      <Sheet open={aboutOpen} onClose={() => setAboutOpen(false)} title="О проекте">
        <div className="pb-2 text-[12.5px] leading-relaxed text-ink-soft">
          <div className="mb-3 flex items-center gap-3 rounded-[18px] bg-paper p-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-clay text-ink">
              <UserRound size={18} />
            </span>
            <p className="text-[11.5px] font-medium text-ink-soft">
              <b className="font-bold text-ink">SEVER Mini App</b> — демо-прототип Telegram Mini App для витрины
              маркетплейса: каталог, корзина, оформление заказа и админ-панель.
            </p>
          </div>
          <ul className="space-y-2">
            <li>• React 19, TypeScript, Vite, Tailwind CSS, React Router.</li>
            <li>• Telegram WebApp SDK: тема, haptic feedback, BackButton и MainButton.</li>
            <li>• Serverless API на Vercel: проверка initData по HMAC-SHA256, заказы, смена статусов.</li>
            <li>• Демо-режим: оплата имитируется, деньги не списываются, а данные заказов носят демонстрационный характер.</li>
          </ul>
          {session?.demo && (
            <p className="mt-3 rounded-[16px] bg-clay-light px-3.5 py-2.5 text-[11.5px] font-medium text-ink">
              Вы открыли приложение вне Telegram. Внутри мессенджера имя и аватар подтягиваются из Telegram, а доступ
              к заказам подтверждается подписью initData.
            </p>
          )}
        </div>
      </Sheet>
    </div>
  );
}

type MenuRowProps = {
  icon: typeof Package;
  label: string;
  hint?: string;
  onClick: () => void;
  last?: boolean;
};

function MenuRow({ icon: Icon, label, hint, onClick, last = false }: MenuRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-paper ${
        last ? '' : 'border-b border-line'
      }`}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[13px] bg-paper text-ink">
        <Icon size={17} strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-bold leading-tight text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-[10.5px] font-medium text-ink-muted">{hint}</span>}
      </span>
      <ChevronRight size={16} className="shrink-0 text-ink-muted" />
    </button>
  );
}
