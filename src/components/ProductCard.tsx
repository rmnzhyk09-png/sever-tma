import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { discountPercent, getBrand } from '../lib/catalog';
import { formatPrice } from '../lib/format';
import { useStore } from '../lib/store';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useStore();
  const brand = getBrand(product.brandId);
  const isFavorite = favorites.includes(product.id);
  const discount = discountPercent(product);

  return (
    <article className="group relative flex flex-col">
      <button
        type="button"
        onClick={() => navigate(`/product/${product.id}`)}
        className="relative block w-full overflow-hidden rounded-[20px] bg-[#EDEDEA] text-left"
        aria-label={product.name}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className={`aspect-[4/5] w-full object-cover transition duration-500 ${
            product.inStock ? 'group-active:scale-[1.03]' : 'opacity-55 grayscale-[.25]'
          }`}
        />
        {discount > 0 && product.inStock && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-clay px-2 py-0.5 text-[10px] font-extrabold text-ink">
            −{discount}%
          </span>
        )}
        {!product.inStock && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
            Нет в наличии
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => toggleFavorite(product.id)}
        aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
        className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition active:scale-90"
      >
        <Heart size={16} className={isFavorite ? 'fill-ink text-ink' : 'text-ink'} />
      </button>

      <button type="button" onClick={() => navigate(`/product/${product.id}`)} className="mt-2.5 text-left">
        <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">
          {brand?.name || 'SEVER'}
        </div>
        <div className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-[1.3] text-ink">{product.name}</div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-[14px] font-extrabold text-ink">{formatPrice(product.price)}</span>
          {product.oldPrice && (
            <span className="text-[11px] font-medium text-ink-muted line-through">{formatPrice(product.oldPrice)}</span>
          )}
        </div>
      </button>
    </article>
  );
}
