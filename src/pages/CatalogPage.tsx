import { useMemo, useState } from 'react';
import { Check, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { ProductCard } from '../components/ProductCard';
import { Sheet } from '../components/Sheet';
import { TopHeader } from '../components/TopHeader';
import { categories, getBrand, products } from '../lib/catalog';
import { haptic } from '../lib/telegram';
import type { Product } from '../types';

const SORTS = [
  { id: 'popular', label: 'Популярные' },
  { id: 'price-asc', label: 'Сначала дешевле' },
  { id: 'price-desc', label: 'Сначала дороже' },
  { id: 'new', label: 'Новинки' },
  { id: 'discount', label: 'Со скидкой' },
] as const;

type SortId = (typeof SORTS)[number]['id'];

function sortProducts(list: Product[], sort: SortId): Product[] {
  const copy = [...list];
  copy.sort((a, b) => {
    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    switch (sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'new':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'discount': {
        const da = a.oldPrice ? a.oldPrice - a.price : 0;
        const db = b.oldPrice ? b.oldPrice - b.price : 0;
        return db - da;
      }
      default:
        return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
    }
  });
  if (sort === 'discount') return copy.filter((p) => p.oldPrice && p.oldPrice > p.price);
  return copy;
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortId>(() => (searchParams.get('sort') === 'new' ? 'new' : 'popular'));
  const [sheetOpen, setSheetOpen] = useState(false);

  const activeCategory = searchParams.get('cat') || 'all';

  const setCategory = (categoryId: string) => {
    const next = new URLSearchParams(searchParams);
    if (categoryId === 'all') next.delete('cat');
    else next.set('cat', categoryId);
    setSearchParams(next, { replace: true });
    haptic('select');
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.categoryId === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const brandName = getBrand(product.brandId)?.name ?? '';
      return `${product.name} ${brandName}`.toLowerCase().includes(q);
    });
    return sortProducts(filtered, sort);
  }, [activeCategory, query, sort]);

  const resetFilters = () => {
    setQuery('');
    setSort('popular');
    setSearchParams(new URLSearchParams(), { replace: true });
    haptic('light');
  };

  const currentSort = SORTS.find((item) => item.id === sort)?.label || 'Популярные';

  return (
    <div>
      <TopHeader />
      <main className="-mt-4 min-h-[70vh] rounded-t-[26px] bg-paper pb-28">
        <div className="px-4 pt-5">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Витрина</div>
              <h1 className="mt-1 font-display text-[28px] font-bold leading-none tracking-[-0.02em]">Каталог</h1>
            </div>
            <span className="pb-1 text-[11px] font-semibold text-ink-muted">{products.length} вещей</span>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <label className="relative flex-1">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Поиск по вещам и брендам"
                className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-[13px] font-medium text-ink outline-none placeholder:text-ink-muted/70 focus:border-ink/40"
              />
            </label>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label="Сортировка"
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-clay transition active:scale-95"
            >
              <SlidersHorizontal size={18} />
              {sort !== 'popular' && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-clay" />}
            </button>
          </div>

          <div className="scrollbar-none -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition active:scale-95 ${
                activeCategory === 'all' ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft'
              }`}
            >
              Все
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategory(category.id)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition active:scale-95 ${
                  activeCategory === category.id ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between px-4 text-[11px] font-semibold text-ink-muted">
          <span>
            {list.length} {list.length === 1 ? 'товар' : list.length < 5 ? 'товара' : 'товаров'}
          </span>
          <button type="button" onClick={() => setSheetOpen(true)} className="text-ink underline decoration-line underline-offset-4">
            {currentSort}
          </button>
        </div>

        {list.length > 0 ? (
          <div className="animate-fade-in mt-3 grid grid-cols-2 gap-x-3 gap-y-5 px-4">
            {list.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="Ничего не нашлось"
            text="Попробуйте изменить запрос или выбрать другую категорию."
            actionLabel="Сбросить фильтры"
            onAction={resetFilters}
          />
        )}
      </main>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Сортировка">
        <div className="space-y-1 pb-2">
          {SORTS.map((option) => {
            const active = option.id === sort;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setSort(option.id);
                  haptic('select');
                  setSheetOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-[13.5px] font-semibold transition ${
                  active ? 'bg-ink text-white' : 'bg-paper text-ink active:bg-paper-warm'
                }`}
              >
                {option.label}
                {active && (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-clay text-ink">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              resetFilters();
              setSheetOpen(false);
            }}
            className="mt-2 w-full py-2 text-center text-[12px] font-semibold text-ink-muted"
          >
            Сбросить фильтры
          </button>
        </div>
      </Sheet>
    </div>
  );
}
