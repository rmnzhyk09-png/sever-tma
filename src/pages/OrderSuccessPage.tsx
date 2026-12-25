import { Check } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { OrderItemsList } from '../components/OrderItems';
import { formatDate, formatPrice } from '../lib/format';
import { DELIVERY_LABELS, PAYMENT_LABELS, STATUS_META } from '../lib/orders';
import { useStore } from '../lib/store';
import type { Order } from '../types';

export function OrderSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { localOrders } = useStore();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const order = stateOrder ?? localOrders[0];

  return (
    <div>
      <header className="bg-ink px-4 pb-8 pt-4 text-white">
        <Logo />
      </header>
      <main className="-mt-4 min-h-[80vh] rounded-t-[26px] bg-paper px-4 pb-12 pt-8">
        <div className="flex flex-col items-center text-center">
          <div className="animate-pop grid h-20 w-20 place-items-center rounded-full bg-clay text-ink shadow-lift">
            <Check size={38} strokeWidth={3} />
          </div>
          <h1 className="mt-5 font-display text-[30px] font-bold leading-tight tracking-[-0.02em]">Заказ оформлен!</h1>
          <p className="mt-2 max-w-[280px] text-[13px] leading-relaxed text-ink-muted">
            {order
              ? `Заказ №${order.number} принят. Статус и состав можно смотреть в разделе «Мои заказы».`
              : 'Заказ принят. Статус и состав можно смотреть в разделе «Мои заказы».'}
          </p>
        </div>

        {order && (
          <div className="animate-fade-in mt-6 rounded-[24px] border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-grot text-[17px] font-bold tracking-tight">Заказ №{order.number}</div>
                <div className="mt-0.5 text-[11px] text-ink-muted">{formatDate(order.createdAt)}</div>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold ${STATUS_META[order.status].chip}`}>
                {STATUS_META[order.status].label}
              </span>
            </div>

            <div className="mt-4 border-t border-line pt-3.5">
              <OrderItemsList items={order.items} />
            </div>

            <div className="mt-3.5 space-y-1.5 border-t border-line pt-3 text-[11.5px] text-ink-muted">
              <div className="flex justify-between gap-3">
                <span>Доставка</span>
                <span className="font-semibold text-ink">{DELIVERY_LABELS[order.delivery] || order.delivery}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Оплата</span>
                <span className="font-semibold text-ink">{PAYMENT_LABELS[order.payment] || order.payment}</span>
              </div>
              {order.address && (
                <div className="flex justify-between gap-3">
                  <span>Адрес</span>
                  <span className="text-right font-semibold text-ink">
                    {order.city}, {order.address}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <span className="font-grot text-[13px] font-bold uppercase tracking-[0.1em]">Итого</span>
              <span className="font-grot text-[22px] font-bold tracking-tight">{formatPrice(order.total)}</span>
            </div>
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => navigate('/orders', { replace: true })}
            className="flex h-[52px] w-full items-center justify-center rounded-full bg-ink text-[14px] font-bold text-white transition active:scale-[.98]"
          >
            Мои заказы
          </button>
          <button
            type="button"
            onClick={() => navigate('/', { replace: true })}
            className="flex h-[48px] w-full items-center justify-center rounded-full border border-line bg-white text-[13px] font-bold text-ink transition active:scale-[.98]"
          >
            На главную
          </button>
        </div>

        <p className="mt-4 text-center text-[10.5px] leading-relaxed text-ink-muted">
          Демо-оплата: деньги не списываются. Заказ сохранён на сервере и виден в админ-панели.
        </p>
      </main>
    </div>
  );
}
