import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  LockKeyhole,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Wallet,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { HeaderCartButton, PageHeader } from '../components/PageHeader';
import { api, ApiError } from '../lib/api';
import { formatDate, formatPrice, plural } from '../lib/format';
import { DELIVERY_LABELS, PAYMENT_LABELS, STATUS_META } from '../lib/orders';
import { useStore } from '../lib/store';
import { haptic } from '../lib/telegram';
import type { Order, OrderStatus } from '../types';

const STATUSES: OrderStatus[] = ['new', 'confirmed', 'shipping', 'done', 'cancelled'];

const FILTERS: { id: OrderStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'Все' },
  ...STATUSES.map((status) => ({ id: status, label: STATUS_META[status].label })),
];

export function AdminPage() {
  const navigate = useNavigate();
  const { session, notify } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isAdmin = Boolean(session?.isAdmin);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.allOrders();
      setOrders(response.orders);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось загрузить заказы');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const active = orders.filter((order) => order.status !== 'cancelled');
    return {
      revenue: active.reduce((sum, order) => sum + order.total, 0),
      count: orders.length,
      fresh: orders.filter((order) => order.status === 'new').length,
      done: orders.filter((order) => order.status === 'done').length,
    };
  }, [orders]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('all', orders.length);
    for (const order of orders) map.set(order.status, (map.get(order.status) || 0) + 1);
    return map;
  }, [orders]);

  const visible = useMemo(
    () => (filter === 'all' ? orders : orders.filter((order) => order.status === filter)),
    [filter, orders],
  );

  const changeStatus = async (order: Order, status: OrderStatus) => {
    if (status === order.status || updatingId) return;
    setUpdatingId(order.id);
    try {
      const response = await api.updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((item) => (item.id === order.id ? response.order : item)));
      haptic('success');
      notify(`Заказ №${order.number}: ${STATUS_META[status].label.toLowerCase()}`);
    } catch (err) {
      haptic('error');
      notify(err instanceof ApiError ? err.message : 'Не удалось обновить статус');
    } finally {
      setUpdatingId(null);
    }
  };

  if (!session) {
    return (
      <div>
        <PageHeader title="Админ-панель" fallback="/profile" />
        <main className="bg-paper px-4 pt-5">
          <div className="h-[150px] animate-pulse rounded-[26px] bg-white/70" />
          <div className="mt-4 space-y-3">
            {[0, 1].map((item) => (
              <div key={item} className="h-[190px] animate-pulse rounded-[24px] border border-line bg-white/70" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (!session.isAdmin) {
    return (
      <div>
        <PageHeader title="Админ-панель" fallback="/profile" />
        <main className="min-h-[70vh] bg-paper">
          <EmptyState
            icon={LockKeyhole}
            title="Доступ ограничен"
            text="Панель управления заказами доступна только администраторам из списка ADMIN_IDS. Ваш Telegram ID не входит в него."
            actionLabel="В профиль"
            onAction={() => navigate('/profile')}
          />
        </main>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Админ-панель"
        fallback="/profile"
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              aria-label="Обновить заказы"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            </button>
            <HeaderCartButton />
          </div>
        }
      />
      <main className="min-h-[80vh] bg-paper px-4 pb-12 pt-5">
        <section className="relative overflow-hidden rounded-[26px] bg-clay p-5 text-ink">
          <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-white/40 blur-2xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/65">
              <Wallet size={13} />
              Выручка по активным заказам
            </div>
            <div className="mt-2 font-grot text-[34px] font-bold leading-none tracking-tight">{formatPrice(stats.revenue)}</div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <MiniStat label="Всего заказов" value={stats.count} />
              <MiniStat label="Новых" value={stats.fresh} strong />
              <MiniStat label="Доставлено" value={stats.done} />
            </div>
          </div>
        </section>

        {error && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-[18px] border border-[#F1C9C9] bg-[#FBE7E7] px-4 py-3 text-[12px] font-semibold text-[#A83232]">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void load()}
              className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-ink"
            >
              Повторить
            </button>
          </div>
        )}

        <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {FILTERS.map((item) => {
            const active = filter === item.id;
            const count = counts.get(item.id) || 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFilter(item.id);
                  haptic('select');
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition active:scale-95 ${
                  active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft'
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-extrabold leading-none ${
                    active ? 'bg-clay text-ink' : 'bg-paper text-ink-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {loading && orders.length === 0 && (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-[210px] animate-pulse rounded-[24px] border border-line bg-white/70" />
            ))}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <EmptyState
            icon={Package}
            title="Заказов пока нет"
            text="Как только покупатель оформит заказ в мини-приложении, он появится здесь."
          />
        )}

        {!loading && orders.length > 0 && visible.length === 0 && (
          <EmptyState
            icon={Package}
            title="В этом статусе пусто"
            text="Выберите другой фильтр, чтобы увидеть остальные заказы."
            actionLabel="Показать все"
            onAction={() => setFilter('all')}
          />
        )}

        <div className="mt-4 space-y-3">
          {visible.map((order) => {
            const meta = STATUS_META[order.status];
            const updating = updatingId === order.id;
            return (
              <article key={order.id} className="animate-fade-in overflow-hidden rounded-[24px] border border-line bg-white">
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                        <span className="font-grot text-[16px] font-bold tracking-tight">Заказ №{order.number}</span>
                      </div>
                      <div className="mt-1 text-[11px] text-ink-muted">{formatDate(order.createdAt)}</div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${meta.chip}`}>{meta.label}</span>
                  </div>

                  <div className="mt-3.5 grid gap-1.5 rounded-[18px] bg-paper p-3.5 text-[12px]">
                    <div className="flex items-center gap-2 font-bold text-ink">
                      <UserRound size={13} className="shrink-0 text-ink-muted" />
                      {order.customerName}
                    </div>
                    <div className="flex items-center gap-2 text-ink-soft">
                      <Phone size={13} className="shrink-0 text-ink-muted" />
                      <a href={`tel:${order.phone}`} className="font-semibold underline decoration-line underline-offset-2">
                        {order.phone}
                      </a>
                    </div>
                    <div className="flex items-start gap-2 text-ink-soft">
                      <MapPin size={13} className="mt-0.5 shrink-0 text-ink-muted" />
                      <span>
                        {order.city}
                        {order.address ? `, ${order.address}` : ''}
                        <span className="block text-[10.5px] text-ink-muted">
                          {DELIVERY_LABELS[order.delivery] || order.delivery} · {PAYMENT_LABELS[order.payment] || order.payment}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    {order.items.map((item, index) => (
                      <div key={`${item.productId}-${index}`} className="flex items-center gap-2.5 text-[12px]">
                        <div className="h-[42px] w-[34px] shrink-0 overflow-hidden rounded-[10px] bg-[#EDEDEA]">
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-1 font-semibold leading-tight text-ink">{item.name}</div>
                          <div className="mt-0.5 text-[10.5px] text-ink-muted">
                            {item.size} · {item.color} · ×{item.qty}
                          </div>
                        </div>
                        <span className="shrink-0 font-bold text-ink">{formatPrice(item.price * item.qty)}</span>
                      </div>
                    ))}
                  </div>

                  {order.comment && (
                    <div className="mt-3 rounded-[14px] bg-paper px-3 py-2 text-[11px] leading-snug text-ink-soft">
                      Комментарий: {order.comment}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                    <span className="font-grot text-[11.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">Итого</span>
                    <span className="font-grot text-[20px] font-bold tracking-tight text-ink">{formatPrice(order.total)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 border-t border-line bg-paper/60 px-4 py-3">
                  <label htmlFor={`status-${order.id}`} className="shrink-0 text-[11px] font-bold text-ink-soft">
                    Статус
                  </label>
                  <div className="relative min-w-0 flex-1">
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      disabled={updating}
                      onChange={(event) => void changeStatus(order, event.target.value as OrderStatus)}
                      className="h-10 w-full appearance-none rounded-full border border-line bg-white pl-3.5 pr-9 text-[12.5px] font-bold text-ink outline-none transition focus:border-ink disabled:opacity-60"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_META[status].label}
                        </option>
                      ))}
                    </select>
                    {updating ? (
                      <Loader2 size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-ink-muted" />
                    ) : (
                      <ShieldCheck size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-5 text-center text-[10.5px] leading-relaxed text-ink-muted">
          Покупатель получит уведомление в Telegram при смене статуса, если на сервере задан BOT_TOKEN.
          <br />
          {orders.length} {plural(orders.length, 'заказ', 'заказа', 'заказов')} в выборке
        </p>
      </main>
    </div>
  );
}

function MiniStat({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`rounded-[16px] px-2.5 py-2.5 ${strong ? 'bg-ink text-white' : 'bg-white/55 text-ink'}`}>
      <div className={`font-grot text-[20px] font-bold leading-none ${strong ? 'text-clay' : ''}`}>{value}</div>
      <div className={`mt-1 text-[9.5px] font-semibold leading-tight ${strong ? 'text-white/65' : 'text-ink/60'}`}>{label}</div>
    </div>
  );
}
