import { useEffect, useState } from 'react';
import { CreditCard, MapPin, ShieldCheck, ShoppingBag, Sparkles, Store, Truck, Wallet, type LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { api, ApiError } from '../lib/api';
import { formatPrice, plural } from '../lib/format';
import { useStore } from '../lib/store';
import { haptic, useMainButton } from '../lib/telegram';

const DELIVERY_OPTIONS = [
  { id: 'courier', label: 'Курьер', hint: '3–5 дней', icon: Truck },
  { id: 'pickup_point', label: 'ПВЗ', hint: '2–4 дня', icon: Store },
  { id: 'pickup', label: 'Самовывоз', hint: 'сегодня', icon: MapPin },
] as const;

type DeliveryId = (typeof DELIVERY_OPTIONS)[number]['id'];

const PAYMENT_OPTIONS = [
  { id: 'card', label: 'Банковская карта', hint: 'демо-оплата', icon: CreditCard },
  { id: 'stars', label: 'Telegram Stars', hint: 'демо-оплата', icon: Sparkles },
  { id: 'cash', label: 'При получении', hint: 'наличными или картой', icon: Wallet },
] as const;

type PaymentId = (typeof PAYMENT_OPTIONS)[number]['id'];

const inputClass =
  'mt-1.5 h-12 w-full rounded-[16px] border bg-white px-4 text-[14px] font-medium text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-ink';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { session, cartDetailed, cartCount, clearCart, rememberOrder } = useStore();

  const [name, setName] = useState(() => {
    const user = session?.user;
    if (!user) return '';
    return `${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}`;
  });
  const [nameTouched, setNameTouched] = useState(false);
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (nameTouched) return;
    const user = session?.user;
    if (!user) return;
    setName(`${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}`);
  }, [nameTouched, session?.user]);
  const [city, setCity] = useState('');
  const [delivery, setDelivery] = useState<DeliveryId>('courier');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<PaymentId>('card');
  const [comment, setComment] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = cartDetailed.reduce((sum, { item, product }) => sum + product.price * item.qty, 0);

  const errors = {
    name: name.trim().length < 2 ? 'Укажите имя' : '',
    phone: phone.replace(/\D/g, '').length < 10 ? 'Укажите телефон (не менее 10 цифр)' : '',
    city: city.trim().length < 2 ? 'Укажите город' : '',
    address:
      delivery !== 'pickup' && address.trim().length < 4
        ? delivery === 'courier'
          ? 'Укажите адрес доставки'
          : 'Укажите адрес пункта выдачи'
        : '',
  };
  const isValid = Object.values(errors).every((message) => !message);

  const submit = async () => {
    setAttempted(true);
    setError(null);
    if (!isValid) {
      haptic('error');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const { order } = await api.createOrder({
        items: cartDetailed.map(({ item }) => ({
          productId: item.productId,
          size: item.size,
          color: item.color,
          qty: item.qty,
        })),
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          city: city.trim(),
          address: delivery === 'pickup' ? '' : address.trim(),
          delivery,
          payment,
          comment: comment.trim(),
        },
      });
      rememberOrder(order);
      clearCart();
      haptic('success');
      navigate('/order-success', { replace: true, state: { order } });
    } catch (err) {
      haptic('error');
      setError(err instanceof ApiError ? err.message : 'Не удалось оформить заказ. Попробуйте ещё раз.');
      setSubmitting(false);
    }
  };

  const nativeButton = useMainButton({
    text: submitting ? 'Оформляем…' : `Оформить · ${formatPrice(subtotal)}`,
    onClick: submit,
    visible: cartDetailed.length > 0,
    disabled: submitting,
    loading: submitting,
  });

  if (cartDetailed.length === 0) {
    return (
      <div>
        <PageHeader title="Оформление" fallback="/cart" />
        <EmptyState
          icon={ShoppingBag}
          title="Корзина пуста"
          text="Добавьте вещи в корзину, чтобы оформить заказ."
          actionLabel="В каталог"
          onAction={() => navigate('/catalog')}
        />
      </div>
    );
  }

  const deliveryIcon = (icon: LucideIcon) => icon;

  return (
    <div>
      <PageHeader title="Оформление" fallback="/cart" />
      <main className="bg-paper px-4 pb-36 pt-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Шаг 2 из 2</div>
            <h1 className="mt-1 font-display text-[28px] font-bold leading-none tracking-[-0.02em]">Доставка и оплата</h1>
          </div>
          <span className="pb-1 text-[11px] font-semibold text-ink-muted">
            {cartCount} {plural(cartCount, 'товар', 'товара', 'товаров')}
          </span>
        </div>

        {error && (
          <div className="mt-4 rounded-[18px] border border-[#F1C9C9] bg-[#FBE7E7] px-4 py-3 text-[12px] font-semibold text-[#A83232]">
            {error}
          </div>
        )}
        {attempted && !isValid && (
          <div className="mt-4 rounded-[18px] border border-[#F1DDA0] bg-clay-light px-4 py-3 text-[12px] font-semibold text-ink">
            Проверьте выделенные поля — без них заказ нельзя оформить.
          </div>
        )}

        <section className="mt-5">
          <h2 className="font-grot text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">Получатель</h2>
          <div className="mt-2.5 space-y-3">
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink-soft">Имя и фамилия</span>
              <input
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameTouched(true);
                }}
                placeholder="Как к вам обращаться"
                autoComplete="name"
                className={`${inputClass} ${attempted && errors.name ? 'border-danger' : 'border-line'}`}
              />
              {attempted && errors.name && <span className="mt-1 block text-[11px] font-semibold text-danger">{errors.name}</span>}
            </label>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink-soft">Телефон</span>
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+7 999 123-45-67"
                autoComplete="tel"
                inputMode="tel"
                className={`${inputClass} ${attempted && errors.phone ? 'border-danger' : 'border-line'}`}
              />
              {attempted && errors.phone && <span className="mt-1 block text-[11px] font-semibold text-danger">{errors.phone}</span>}
            </label>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink-soft">Город</span>
              <input
                type="text"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Например, Уфа"
                autoComplete="address-level2"
                className={`${inputClass} ${attempted && errors.city ? 'border-danger' : 'border-line'}`}
              />
              {attempted && errors.city && <span className="mt-1 block text-[11px] font-semibold text-danger">{errors.city}</span>}
            </label>
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-grot text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">Доставка</h2>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {DELIVERY_OPTIONS.map((option) => {
              const Icon = deliveryIcon(option.icon);
              const active = delivery === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDelivery(option.id)}
                  className={`flex flex-col items-start gap-1 rounded-[18px] border px-3 py-3 text-left transition active:scale-[.97] ${
                    active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
                  }`}
                >
                  <Icon size={17} className={active ? 'text-clay' : 'text-ink'} />
                  <span className="text-[11.5px] font-bold leading-tight">{option.label}</span>
                  <span className={`text-[9.5px] font-medium ${active ? 'text-white/60' : 'text-ink-muted'}`}>{option.hint}</span>
                </button>
              );
            })}
          </div>

          {delivery !== 'pickup' ? (
            <label className="mt-3 block">
              <span className="text-[11.5px] font-semibold text-ink-soft">
                {delivery === 'courier' ? 'Адрес доставки' : 'Адрес и код пункта выдачи'}
              </span>
              <input
                type="text"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder={delivery === 'courier' ? 'Улица, дом, квартира' : 'Город, улица, пункт выдачи'}
                autoComplete="street-address"
                className={`${inputClass} ${attempted && errors.address ? 'border-danger' : 'border-line'}`}
              />
              {attempted && errors.address && (
                <span className="mt-1 block text-[11px] font-semibold text-danger">{errors.address}</span>
              )}
            </label>
          ) : (
            <div className="mt-3 rounded-[18px] border border-line bg-white px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
              Заберёте заказ в шоуруме SEVER. Точный адрес и время подтвердим в Telegram после сборки заказа.
            </div>
          )}

          <label className="mt-3 block">
            <span className="text-[11.5px] font-semibold text-ink-soft">Комментарий курьеру</span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={2}
              maxLength={300}
              placeholder="Необязательно: подъезд, домофон, удобное время"
              className="mt-1.5 w-full resize-none rounded-[16px] border border-line bg-white px-4 py-3 text-[13px] font-medium text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-ink"
            />
          </label>
        </section>

        <section className="mt-6">
          <h2 className="font-grot text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">Оплата</h2>
          <div className="mt-2.5 space-y-2">
            {PAYMENT_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = payment === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setPayment(option.id);
                    haptic('select');
                  }}
                  className={`flex w-full items-center gap-3 rounded-[18px] border px-3.5 py-3 text-left transition active:scale-[.99] ${
                    active ? 'border-ink bg-white' : 'border-line bg-white/70'
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                      active ? 'bg-clay text-ink' : 'bg-paper text-ink-muted'
                    }`}
                  >
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-bold leading-tight text-ink">{option.label}</span>
                    <span className="mt-0.5 block text-[10.5px] font-medium text-ink-muted">{option.hint}</span>
                  </span>
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                      active ? 'border-ink bg-ink' : 'border-line'
                    }`}
                  >
                    {active && <span className="h-2 w-2 rounded-full bg-clay" />}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-2.5 flex items-start gap-2 rounded-[16px] bg-clay-light px-3.5 py-2.5 text-[11px] font-medium leading-snug text-ink">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" />
            Демо-режим: оплата имитируется, деньги не списываются. В продакшене подключается эквайринг или Telegram Stars.
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-grot text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">Ваш заказ</h2>
          <div className="mt-2.5 rounded-[22px] border border-line bg-white p-4">
            <div className="space-y-2">
              {cartDetailed.map(({ item, product }) => (
                <div key={item.key} className="flex items-start justify-between gap-3 text-[12px]">
                  <div className="min-w-0">
                    <div className="line-clamp-1 font-semibold text-ink">{product.name}</div>
                    <div className="mt-0.5 text-[10.5px] text-ink-muted">
                      {item.size} · {item.color} · ×{item.qty}
                    </div>
                  </div>
                  <span className="shrink-0 font-bold text-ink">{formatPrice(product.price * item.qty)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[11.5px] text-ink-muted">
              <span>Доставка</span>
              <span className="font-semibold text-ok">Бесплатно</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
              <span className="font-grot text-[13px] font-bold uppercase tracking-[0.1em]">Итого</span>
              <span className="font-grot text-[22px] font-bold tracking-tight">{formatPrice(subtotal)}</span>
            </div>
          </div>
        </section>
      </main>

      {!nativeButton && (
        <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-white/95 p-4 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur">
          <button
            type="button"
            disabled={submitting}
            onClick={() => void submit()}
            className="flex h-[52px] w-full items-center justify-center rounded-full bg-clay text-[15px] font-extrabold text-ink shadow-card transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Оформляем…' : `Оформить заказ · ${formatPrice(subtotal)}`}
          </button>
        </div>
      )}
    </div>
  );
}
