import { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, ChevronRight, Package, ShieldCheck, Sparkles, Truck, type LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { TopHeader } from '../components/TopHeader';
import { brandCount, categories, getBrand, products } from '../lib/catalog';
import { formatPrice } from '../lib/format';

const TRUST: { icon: LucideIcon; text: string }[] = [
  { icon: Truck, text: 'Доставка 3–5 дней' },
  { icon: ShieldCheck, text: 'Онлайн-оплата' },
  { icon: Package, text: `${brandCount} брендов` },
];

function SectionTitle({ title, action, onClick }: { title: string; action?: string; onClick?: () => void }) {
  return (
    <div className="flex items-center justify-between px-4">
      <h2 className="font-grot text-[18px] font-bold uppercase tracking-tight text-ink">{title}</h2>
      {action && onClick && (
        <button
          type="button"
          onClick={onClick}
          className="inline-flex items-center gap-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted transition active:opacity-60"
        >
          {action}
          <ChevronRight size={13} />
        </button>
      )}
    </div>
  );
}

export function HomePage() {
  const navigate = useNavigate();

  const heroProduct = useMemo(() => products.find((p) => p.id === 'palto-zerno') ?? products[0], []);
  const hits = useMemo(
    () =>
      [...products]
        .filter((p) => p.inStock)
        .sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount)
        .slice(0, 4),
    [],
  );
  const fresh = useMemo(
    () =>
      [...products]
        .filter((p) => p.inStock)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
    [],
  );

  if (!heroProduct) return null;
  const heroBrand = getBrand(heroProduct.brandId);

  return (
    <div>
      <TopHeader />
      <main className="-mt-4 rounded-t-[26px] bg-paper pb-28">
        <section className="px-4 pt-5">
          <div className="relative overflow-hidden rounded-[26px] bg-clay p-5 text-ink">
            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-white/35 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 -left-10 h-36 w-36 rounded-full bg-ink/10 blur-2xl" />
            <div className="relative z-10 grid grid-cols-[1.06fr_.94fr] items-center gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white">
                  <Sparkles size={11} className="text-clay" />
                  Новая коллекция
                </span>
                <h1 className="mt-3 font-display text-[30px] font-bold leading-[0.98] tracking-[-0.02em]">
                  Зима
                  <br />
                  без компромиссов
                </h1>
                <p className="mt-2.5 max-w-[180px] text-[11.5px] font-medium leading-snug text-ink/70">
                  {products.length} вещей от {brandCount} независимых брендов — в одном мини-приложении.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/catalog')}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[12px] font-bold text-white transition active:scale-95"
                >
                  Смотреть каталог
                  <ArrowRight size={14} className="text-clay" />
                </button>
              </div>
              <button type="button" onClick={() => navigate(`/product/${heroProduct.id}`)} className="relative block">
                <div className="absolute -inset-3 rounded-full bg-white/40 blur-xl" />
                <img
                  src={heroProduct.images[0]}
                  alt={heroProduct.name}
                  className="relative aspect-[4/5] w-full rounded-[20px] object-cover shadow-lift"
                />
                <span className="absolute -bottom-2 -left-2 rounded-xl bg-white px-2.5 py-1.5 text-[10px] font-extrabold text-ink shadow-card">
                  {formatPrice(heroProduct.price)}
                </span>
                <span className="absolute right-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur">
                  {heroBrand?.name || 'SEVER'}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {TRUST.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex flex-col items-center gap-1.5 rounded-[18px] border border-line bg-white px-2 py-2.5 text-center"
              >
                <Icon size={17} strokeWidth={1.8} className="text-ink" />
                <span className="text-[10px] font-semibold leading-tight text-ink-soft">{text}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionTitle title="Категории" action="Все" onClick={() => navigate('/catalog')} />
          <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => navigate(`/catalog?cat=${category.id}`)}
                className="shrink-0 rounded-full border border-line bg-white px-3.5 py-2 text-[12px] font-semibold text-ink-soft transition active:scale-95 active:bg-clay"
              >
                {category.name}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionTitle title="Хиты недели" action="В каталог" onClick={() => navigate('/catalog')} />
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 px-4">
            {hits.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        <section className="mt-6 px-4">
          <div className="flex items-center justify-between gap-3 overflow-hidden rounded-[22px] bg-ink px-4 py-4 text-white">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay">Бренды</div>
              <div className="mt-1 font-display text-[20px] font-semibold leading-tight">{brandCount} независимых марок</div>
              <div className="mt-1 text-[11px] text-white/60">от локальных ателье до дизайнеров</div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-clay text-ink transition active:scale-95"
              aria-label="Открыть каталог"
            >
              <ArrowUpRight size={20} />
            </button>
          </div>
        </section>

        <section className="mt-6">
          <SectionTitle title="Новинки" action="Ещё" onClick={() => navigate('/catalog?sort=new')} />
          <div className="scrollbar-none mt-3 flex gap-3 overflow-x-auto px-4 pb-2">
            {fresh.map((product) => (
              <div key={product.id} className="w-[148px] shrink-0">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
