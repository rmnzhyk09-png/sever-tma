import type { Order, OrderStatus, Session } from '../types';
import { initDataRaw } from './telegram';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const initData = initDataRaw();
  if (initData) headers.set('x-telegram-init-data', initData);

  let response: Response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiError('Нет соединения с сервером', 0);
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    /* not JSON */
  }

  if (!response.ok) {
    const message = (data as { error?: string } | null)?.error || `Ошибка ${response.status}`;
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export type CreateOrderPayload = {
  items: { productId: string; size: string; color: string; qty: number }[];
  customer: {
    name: string;
    phone: string;
    city: string;
    address: string;
    delivery: string;
    payment: string;
    comment?: string;
  };
};

export const api = {
  session: () => request<Session>('/api/session', { method: 'POST' }),
  myOrders: () => request<{ orders: Order[] }>('/api/orders'),
  allOrders: () => request<{ orders: Order[] }>('/api/orders?all=1'),
  createOrder: (payload: CreateOrderPayload) =>
    request<{ order: Order }>('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrderStatus: (id: string, status: OrderStatus) =>
    request<{ order: Order }>('/api/orders', { method: 'PATCH', body: JSON.stringify({ id, status }) }),
};
