import { formatPrice } from '../lib/format';
import type { OrderItem } from '../types';

export function OrderItemsList({ items }: { items: OrderItem[] }) {
  return (
    <div className="space-y-2.5">
      {items.map((item, index) => (
        <div key={`${item.productId}-${item.size}-${item.color}-${index}`} className="flex items-center gap-3">
          <div className="h-[54px] w-[44px] shrink-0 overflow-hidden rounded-[12px] bg-[#EDEDEA]">
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="line-clamp-1 text-[12.5px] font-semibold leading-tight">{item.name}</div>
            <div className="mt-0.5 text-[10.5px] text-ink-muted">
              {item.size} · {item.color} · ×{item.qty}
            </div>
          </div>
          <div className="shrink-0 text-[12.5px] font-bold">{formatPrice(item.price * item.qty)}</div>
        </div>
      ))}
    </div>
  );
}
