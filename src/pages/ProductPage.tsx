import { useEffect, useMemo, useState } from 'react';
import { Check, Heart, RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { HeaderCartButton, PageHeader } from '../components/PageHeader';
import { ProductCard } from '../components/ProductCard';
import { discountPercent, getBrand, getCategory, getProduct, products } from '../lib/catalog';
import { formatPrice } from '../lib/format';
import { useStore } from '../lib/store';
import { useMainButton } from '../lib/telegram';

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const product = getProduct(id);
  const { addToCart, favorites, toggleFavorite, notify } = useStore();

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');

  useEffect(() => {
    setActiveImage(0);
    setSize(product?.sizes[0] ?? '');
    setColor(product?.colors[0] ?? '');
  }, [product?.id]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((item) => item.id !== product.id && item.inStock && item.categoryId === product.categoryId)
      .slice(0, 4);
  }, [product]);

  const handleAdd = () => {
    if (!product || !product.inStock) return;
    addToCart(product.id, size, color, 1);
    notify('Добавлено в корзину');
    navigate('/cart');
  };

  const nativeButton = useMainButton({
    text: product ? `В корзину · ${formatPrice(product.price)}` : 'В корзину',
    onClick: handleAdd,
    visible: Boolean(product),
    disabled: !product?.inStock,
  });

  if (!product) {
    return (
      <div>
        <PageHeader title="Товар не найден" fallback="/catalog" />
        <EmptyState
          icon={RotateCcw}
          title="Такой вещи нет"
          text="Возможно, товар убрали с витрины. Посмотрите другие позиции в каталоге."
          actionLabel="В каталог"
          onAction={() => navigate('/catalog')}
        />
      </div>
    );
  }

  const brand = getBrand(product.brandId);
  const category = getCategory(product.categoryId);
  const discount = discountPercent(product);
  const isFavorite = favorites.includes(product.id);
  const images = product.images.length > 0 ? product.images : ['/products/palto-nord-1.svg'];

  const brandAccentStyle = brand?.accent ? { backgroundColor: brand.accent } : undefined;

  return (
    <div>
      <PageHeader title={brand?.name || 'Товар'} fallback="/catalog" right={<HeaderCartButton />} />
      <main className="bg-paper pb-36">
        <div className="relative bg-[#EDEDEA]">
          <div className="relative mx-auto aspect-[4/5] max-h-[440px] w-full overflow-hidden">
            <img
              key={images[activeImage] || images[0]}
              src={images[activeImage] || images[0]}
              alt={product.name}
              className="animate-fade-in h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/10 to-transparent" />
            {discount > 0 && product.inStock && (
              <span className="absolute left-4 top-4 rounded-full bg-clay px-3 py-1 text-[11px] font-extrabold text-ink shadow-sm">
                −{discount}%
              </span>
            )}
            {!product.inStock && (
              <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-white">
                Нет в наличии
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-ink shadow-card backdrop-blur transition active:scale-90"
            >
              <Heart size={18} className={isFavorite ? 'fill-ink text-ink' : ''} />
            </button>
            {images.length > 1 && (
              <div className="absolute bottom-10 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-white/80 px-2.5 py-2 backdrop-blur">
                {images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`Фото ${index + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      index === activeImage ? 'w-6 bg-ink' : 'w-1.5 bg-ink/25'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="relative -mt-5 rounded-t-[28px] bg-paper px-4 pb-4 pt-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full" style={brandAccentStyle ?? { backgroundColor: '#0A0A0A' }} />
              {brand?.name || 'SEVER'}
            </span>
            {category && (
              <span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold text-ink-muted">
                {category.name}
              </span>
            )}
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-ink">
              <Star size={13} className="fill-clay text-clay" />
              {product.rating.toFixed(1)}
              <span className="font-medium text-ink-muted">({product.reviewsCount})</span>
            </span>
          </div>

          <h1 className="mt-3 font-display text-[27px] font-bold leading-[1.05] tracking-[-0.02em] text-ink">
            {product.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-grot text-[26px] font-bold tracking-tight text-ink">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <span className="text-[14px] font-medium text-ink-muted line-through">{formatPrice(product.oldPrice)}</span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-clay px-2 py-0.5 text-[10px] font-extrabold text-ink">−{discount}%</span>
            )}
          </div>

          <div className="mt-4 rounded-[22px] border border-line bg-white p-3.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
              <span className="font-grot uppercase tracking-[0.12em] text-ink-muted">Цвет</span>
              <span className="text-ink">{color || '—'}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colors.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setColor(option)}
                  className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition active:scale-95 ${
                    color === option ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 text-[11px] font-semibold">
              <span className="font-grot uppercase tracking-[0.12em] text-ink-muted">Размер</span>
              <span className="text-ink-muted">Таблица: EU</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  className={`h-10 min-w-[46px] rounded-[14px] border px-2 text-[12px] font-bold transition active:scale-95 ${
                    size === option ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            {!product.inStock && (
              <p className="mt-3 rounded-xl bg-paper px-3 py-2 text-[11.5px] font-medium text-ink-muted">
                Этой позиции сейчас нет на складе. Загляните в похожие вещи ниже.
              </p>
            )}
          </div>

          <section className="mt-5">
            <h2 className="font-grot text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">Описание</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{product.description}</p>
          </section>

          {product.features.length > 0 && (
            <section className="mt-4 rounded-[22px] border border-line bg-white p-3.5">
              <h2 className="font-grot text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">Детали</h2>
              <ul className="mt-2.5 grid gap-2">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[12.5px] font-medium text-ink-soft">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-clay text-ink">
                      <Check size={10} strokeWidth={3.5} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[12px]">
                <span className="text-ink-muted">Состав</span>
                <span className="font-semibold text-ink">{product.material}</span>
              </div>
            </section>
          )}

          {brand && (
            <section className="mt-4 flex items-center gap-3 rounded-[22px] bg-ink p-3.5 text-white">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] font-grot text-[13px] font-bold text-white"
                style={brandAccentStyle}
              >
                {brand.logoText}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-grot text-[14px] font-bold tracking-tight">{brand.name}</div>
                <div className="mt-0.5 truncate text-[11px] text-white/60">
                  {brand.city} · с {brand.founded} года
                </div>
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-clay">Бренд</span>
            </section>
          )}

          <section className="mt-4 grid grid-cols-3 gap-2">
            {[
              { icon: Truck, title: 'Доставка', text: '3–5 дней' },
              { icon: ShieldCheck, title: 'Оплата', text: 'безопасно' },
              { icon: RotateCcw, title: 'Возврат', text: '14 дней' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-[18px] border border-line bg-white px-2 py-3 text-center">
                <Icon size={18} strokeWidth={1.8} className="mx-auto text-ink" />
                <div className="mt-1.5 text-[11px] font-bold text-ink">{title}</div>
                <div className="text-[10px] text-ink-muted">{text}</div>
              </div>
            ))}
          </section>
        </div>

        {related.length > 0 && (
          <section className="mt-5 px-4">
            <h2 className="font-grot text-[18px] font-bold uppercase tracking-tight text-ink">Похожие вещи</h2>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      {!nativeButton && (
        <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-white/95 p-4 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAdd}
            className="flex h-[52px] w-full items-center justify-center rounded-full bg-clay text-[15px] font-extrabold text-ink shadow-card transition active:scale-[.98] disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-muted"
          >
            {product.inStock ? `В корзину · ${formatPrice(product.price)}` : 'Нет в наличии'}
          </button>
        </div>
      )}
    </div>
  );
}
