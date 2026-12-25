import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { ProductCard } from '../components/ProductCard';
import { TopHeader } from '../components/TopHeader';
import { getProduct } from '../lib/catalog';
import { plural } from '../lib/format';
import { useStore } from '../lib/store';
import type { Product } from '../types';

export function FavoritesPage() {
  const navigate = useNavigate();
  const { favorites } = useStore();
  const items = favorites.map((id) => getProduct(id)).filter((product): product is Product => Boolean(product));

  return (
    <div>
      <TopHeader />
      <main className="-mt-4 min-h-[70vh] rounded-t-[26px] bg-paper pb-28">
        <div className="px-4 pt-5">
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Сохранённое</div>
          <div className="mt-1 flex items-end justify-between">
            <h1 className="font-display text-[28px] font-bold leading-none tracking-[-0.02em]">Избранное</h1>
            <span className="pb-1 text-[11px] font-semibold text-ink-muted">
              {items.length} {plural(items.length, 'вещь', 'вещи', 'вещей')}
            </span>
          </div>
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Пока пусто"
            text="Нажимайте на сердечко у понравившихся вещей — они появятся здесь и сохранятся на устройстве."
            actionLabel="В каталог"
            onAction={() => navigate('/catalog')}
          />
        ) : (
          <div className="animate-fade-in mt-4 grid grid-cols-2 gap-x-3 gap-y-5 px-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
