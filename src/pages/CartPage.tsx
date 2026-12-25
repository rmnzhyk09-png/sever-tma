import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { TopHeader } from '../components/TopHeader';
import { getBrand } from '../lib/catalog';
import { formatPrice, plural } from '../lib/format';
import { useStore } from '../lib/store';

export function CartPage() {
  const navigate = useNavigate();
  const { cartDetailed, cartCount, updateQty, removeFromCart } = useStore();

  const subtotal = cartDetailed.reduce((sum, { item, product }) => sum + product.price * item.qty, 0);
  const oldTotal = cartDetailed.reduce(
    (sum, { item, product }) => sum + (product.oldPrice ?? product.price) * item.qty,
    0,
  );
  const savings = oldTotal - subtotal;

  return (
    <div>
      <TopHeader />
      <main className="-mt-4 min-h-[70vh] rounded-t-[26px] bg-paper pb-28">
        <div className="px-4 pt-5">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Заказ</div>
              <h1 className="mt-1 font-display text-[28px] font-bold leading-none tracking-[-0.02em]">Корзина</h1>
            </div>
            {cartCount > 0 && (
              <span className="pb-1 text-[11px] font-semibold text-ink-muted">
                {cartCount} {plural(cartCount, 'товар', 'товара', 'товаров')}
              </span>
            )}
          </div>
        </div>

        {cartDetailed.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Корзина пуста"
            text="Добавьте понравившиеся вещи из каталога — они сохранятся здесь даже после закрытия приложения."
            actionLabel="В каталог"
            onAction={() => navigate('/catalog')}
          />
        ) : (
          <div className="animate-fade-in mt-4 px-4">
            <div className="space-y-3">
              {cartDetailed.map(({ item, product }) => {
                const brand = getBrand(product.brandId);
                return (
                  <div key={item.key} className="flex gap-3 rounded-[22px] border border-line bg-white p-3">
                    <Link to={`/product/${product.id}`} className="shrink-0">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-[96px] w-[76px] rounded-[16px] bg-[#EDEDEA] object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                            {brand?.name || 'SEVER'}
                          </div>
                          <Link
                            to={`/product/${product.id}`}
                            className="mt-0.5 block line-clamp-2 text-[13px] font-semibold leading-tight text-ink"
                          >
                            {product.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label="Удалить из корзины"
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-muted transition hover:bg-paper active:scale-90"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="mt-1.5 text-[11px] font-medium text-ink-muted">
                        {item.size && `Размер ${item.size}`}
                        {item.size && item.color ? ' · ' : ''}
                        {item.color}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 rounded-full border border-line p-1">
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.qty - 1)}
                            aria-label="Уменьшить количество"
                            className="grid h-7 w-7 place-items-center rounded-full text-ink transition active:bg-paper"
                          >
                            <Minus size={13} strokeWidth={2.4} />
                          </button>
                          <span className="w-5 text-center text-[13px] font-extrabold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            aria-label="Увеличить количество"
                            className="grid h-7 w-7 place-items-center rounded-full text-ink transition active:bg-paper"
                          >
                            <Plus size={13} strokeWidth={2.4} />
                          </button>
                        </div>
                        <div className="text-right">
                          <div className="text-[14px] font-extrabold text-ink">
                            {formatPrice(product.price * item.qty)}
                          </div>
                          {product.oldPrice && (
                            <div className="text-[10px] font-medium text-ink-muted line-through">
                              {formatPrice(product.oldPrice * item.qty)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-[22px] border border-line bg-white p-4">
              <div className="space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between text-ink-soft">
                  <span>Товары</span>
                  <span className="font-semibold">{formatPrice(oldTotal)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex items-center justify-between text-ink">
                    <span>Скидка по акциям</span>
                    <span className="font-bold text-clay-text">−{formatPrice(savings)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-ink-soft">
                  <span>Доставка</span>
                  <span className="font-semibold text-ok">Бесплатно</span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <span className="font-grot text-[13px] font-bold uppercase tracking-[0.1em]">Итого</span>
                <span className="font-grot text-[22px] font-bold tracking-tight">{formatPrice(subtotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[14px] font-bold text-white transition active:scale-[.98]"
            >
              Перейти к оформлению
              <ArrowRight size={16} className="text-clay" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="mt-2 w-full py-2 text-center text-[12px] font-semibold text-ink-muted transition active:opacity-60"
            >
              Продолжить покупки
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[10.5px] font-medium text-ink-muted">
              <ShieldCheck size={13} />
              Безопасная оплата и защита данных
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
