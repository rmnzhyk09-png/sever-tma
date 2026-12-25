const { productMap } = require('./catalog');

const REDIS_KEY = 'sever-tma:orders:v1';
let memoryOrders = null;

function hasRedis() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

async function redisCommand(parts) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(parts),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Redis HTTP ${response.status}`);
  const data = await response.json();
  if (data && data.error) throw new Error(String(data.error));
  return data && Object.prototype.hasOwnProperty.call(data, 'result') ? data.result : null;
}

function makeItem(productId, qty = 1) {
  const product = productMap.get(productId);
  if (!product) return null;
  return {
    productId: product.id,
    name: product.name,
    price: product.price,
    qty,
    size: product.sizes[1] || product.sizes[0] || 'ONE SIZE',
    color: product.colors[0] || '—',
    image: product.images[0],
  };
}

function makeSeedOrder(config) {
  const items = config.items.filter(Boolean);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const createdAt = new Date(Date.now() - config.minutesAgo * 60 * 1000).toISOString();
  return {
    id: `seed-${config.number}`,
    number: config.number,
    userId: config.userId,
    customerName: config.customerName,
    phone: config.phone,
    city: config.city,
    address: config.address,
    delivery: config.delivery,
    payment: config.payment,
    comment: config.comment || '',
    items,
    total,
    status: config.status,
    createdAt,
    updatedAt: createdAt,
  };
}

function seedOrders() {
  return [
    makeSeedOrder({
      number: 1041,
      userId: 999000111,
      customerName: 'Тагир',
      phone: '+7 999 000-11-11',
      city: 'Уфа',
      address: 'ул. Ленина, 12, кв. 5',
      delivery: 'courier',
      payment: 'card',
      minutesAgo: 26,
      status: 'shipping',
      items: [makeItem('dzhemper-loft'), makeItem('sumka-kadr')],
    }),
    makeSeedOrder({
      number: 1042,
      userId: 999000111,
      customerName: 'Тагир',
      phone: '+7 999 000-11-11',
      city: 'Уфа',
      address: 'ПВЗ СДЭК, ул. Ленина, 12',
      delivery: 'pickup_point',
      payment: 'card',
      minutesAgo: 60 * 24 * 8,
      status: 'done',
      items: [makeItem('palto-zerno')],
    }),
    makeSeedOrder({
      number: 1043,
      userId: 700000001,
      customerName: 'Алина',
      phone: '+7 917 555-24-18',
      city: 'Казань',
      address: 'ул. Баумана, 44, кв. 9',
      delivery: 'courier',
      payment: 'stars',
      minutesAgo: 42,
      status: 'new',
      items: [makeItem('plate-forte'), makeItem('botinki-scena')],
    }),
    makeSeedOrder({
      number: 1044,
      userId: 700000002,
      customerName: 'Марат',
      phone: '+7 903 111-77-02',
      city: 'Москва',
      address: 'ПВЗ Ozon, ул. Тверская, 7',
      delivery: 'pickup_point',
      payment: 'card',
      minutesAgo: 60 * 3.5,
      status: 'confirmed',
      items: [makeItem('kardigan-eho')],
    }),
    makeSeedOrder({
      number: 1045,
      userId: 700000003,
      customerName: 'Егор',
      phone: '+7 925 404-19-63',
      city: 'Санкт-Петербург',
      address: 'Невский пр., 28, кв. 14',
      delivery: 'courier',
      payment: 'cash',
      minutesAgo: 60 * 24 * 4,
      status: 'done',
      items: [makeItem('kardigan-pylca'), makeItem('lofery-balans')],
    }),
  ];
}

async function loadOrders() {
  if (hasRedis()) {
    try {
      const raw = await redisCommand(['GET', REDIS_KEY]);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
      const seeded = seedOrders();
      await redisCommand(['SET', REDIS_KEY, JSON.stringify(seeded)]);
      return seeded;
    } catch (error) {
      console.error('[store] Redis load failed:', error.message);
    }
  }
  if (!memoryOrders) memoryOrders = seedOrders();
  return memoryOrders;
}

async function saveOrders(orders) {
  memoryOrders = orders;
  if (hasRedis()) {
    try {
      await redisCommand(['SET', REDIS_KEY, JSON.stringify(orders)]);
    } catch (error) {
      console.error('[store] Redis save failed:', error.message);
    }
  }
}

module.exports = { loadOrders, saveOrders };
