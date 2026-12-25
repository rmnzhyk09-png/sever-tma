import type { OrderStatus } from '../types';

export const STATUS_META: Record<OrderStatus, { label: string; chip: string; dot: string }> = {
  new: { label: 'Новый', chip: 'bg-clay text-ink', dot: 'bg-ink' },
  confirmed: { label: 'Подтверждён', chip: 'bg-[#E8EEFF] text-[#2647C9]', dot: 'bg-[#2647C9]' },
  shipping: { label: 'В доставке', chip: 'bg-[#EFE7FF] text-[#5D34C7]', dot: 'bg-[#5D34C7]' },
  done: { label: 'Доставлен', chip: 'bg-[#E2F3EA] text-[#176B43]', dot: 'bg-[#176B43]' },
  cancelled: { label: 'Отменён', chip: 'bg-[#FBE7E7] text-[#A83232]', dot: 'bg-[#A83232]' },
};

export const DELIVERY_LABELS: Record<string, string> = {
  courier: 'Курьер',
  pickup_point: 'Пункт выдачи',
  pickup: 'Самовывоз',
};

export const PAYMENT_LABELS: Record<string, string> = {
  card: 'Карта (демо)',
  stars: 'Telegram Stars (демо)',
  cash: 'При получении',
};
