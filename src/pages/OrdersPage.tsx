import { useCallback, useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { OrderItemsList } from '../components/OrderItems';
import { PageHeader } from '../components/PageHeader';
import { api, ApiError } from '../lib/api';
import { formatDate, formatPrice, plural } from '../lib/format';
import { DELIVERY_LABELS, PAYMENT_LABELS, STATUS_META } from '../lib/orders';
import { useStore } from '../lib/store';
import type { Order } from '../types';

function mergeOrders(serverOrders: Order[], localOrders: Order[]): Order[] {
  const map = new Map<string, Order>();
  for (const order of [...localOrders, ...serverOrders]) map.set(order.id, order);
  return [...map.values()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function OrdersPage() {
  const navigate = useNavigate();
  const { localOrders } = useStore();
  const [orders, setOrders] = useState<Order[]>(() => localOrders);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.myOrders();
      setOrders(mergeOrders(response.orders, localOrders));
    } catch (err) {
      setOrders((prev) => (prev.length > 0 ? prev : localOrders));
      setError(err instanceof ApiError ? err.message : 'Не удалось загрузить заказы');
    } finally {
      setLoading(false);
    }
  }, [localOrders]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <PageHeader title="Мои заказы" fallback="/profile" />
      <main className="min-h-[70vh] bg-paper px-4 pb-28 pt-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">История покупок</div>
            <h1 className="mt-1 font-display text-[28px] font-bold leading-none tracking-[-0.02em]">Заказы</h1>
          </div>
          {!loading && orders.length > 0 && (
            <span className="pb-1 text-[11px] font-semibold text-ink-muted">
              {orders.length} {plural(orders.length, 'заказ', 'заказа', 'заказов')}
            </span>
          )}
        </div>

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

        {loading && orders.length === 0 && (
          <div className="mt-4 space-y-3">
            {[0, 1].map((item) => (
              <div key={item} className="h-[180px] animate-pulse rounded-[24px] border border-line bg-white/70" />
            ))}
          </div>
        )}

        {!loading && orders.length === 0 && !error && (
          <EmptyState
            icon={Package}
            title="Заказов пока нет"
            text="Выберите вещи в каталоге и оформите первый заказ — он появится здесь вместе со статусом доставки."
            actionLabel="В каталог"
            onAction={() => navigate('/catalog')}
          />
        )}

        <div className="mt-4 space-y-3">
          {orders.map((order) => {
            const meta = STATUS_META[order.status];
            return (
              <article key={order.id} className="animate-fade-in rounded-[24px] border border-line bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-grot text-[16px] font-bold tracking-tight">Заказ №{order.number}</div>
                    <div className="mt-0.5 text-[11px] text-ink-muted">{formatDate(order.createdAt)}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold ${meta.chip}`}>{meta.label}</span>
                </div>

                <div className="mt-3.5 border-t border-line pt-3.5">
                  <OrderItemsList items={order.items} />
                </div>

                <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-[11px] text-ink-muted">
                  <span>
                    Доставка: <span className="font-semibold text-ink-soft">{DELIVERY_LABELS[order.delivery] || order.delivery}</span>
                  </span>
                  <span>
                    Оплата: <span className="font-semibold text-ink-soft">{PAYMENT_LABELS[order.payment] || order.payment}</span>
                  </span>
                </div>
                {order.address && (
                  <div className="mt-1.5 text-[11px] text-ink-muted">
                    {order.city}, {order.address}
                  </div>
                )}
                {order.comment && (
                  <div className="mt-2 rounded-[14px] bg-paper px-3 py-2 text-[11px] text-ink-soft">
                    Комментарий: {order.comment}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <span className="font-grot text-[12px] font-bold uppercase tracking-[0.1em] text-ink-muted">Сумма</span>
                  <span className="font-grot text-[20px] font-bold tracking-tight">{formatPrice(order.total)}</span>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
