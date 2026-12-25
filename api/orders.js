const crypto = require('node:crypto');
const { resolveSession, parseAdminIds, callBotApi } = require('./_lib/telegram');
const { productMap } = require('./_lib/catalog');
const { loadOrders, saveOrders } = require('./_lib/store');

const STATUSES = ['new', 'confirmed', 'shipping', 'done', 'cancelled'];
const STATUS_LABEL = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  shipping: 'В доставке',
  done: 'Доставлен',
  cancelled: 'Отменён',
};
const DELIVERIES = ['courier', 'pickup_point', 'pickup'];
const PAYMENTS = ['card', 'stars', 'cash'];

function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function cleanText(value, maxLength = 300) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function validateOrder(body) {
  const customer = body && typeof body.customer === 'object' && body.customer ? body.customer : {};
  const rawItems = Array.isArray(body && body.items) ? body.items : [];

  const name = cleanText(customer.name, 80);
  const phone = cleanText(customer.phone, 30);
  const city = cleanText(customer.city, 80);
  const delivery = cleanText(customer.delivery, 20);
  const payment = cleanText(customer.payment, 20);
  const address = delivery === 'pickup' ? '' : cleanText(customer.address, 220);
  const comment = cleanText(customer.comment, 300);

  if (name.length < 2) return { ok: false, error: 'Укажите имя' };
  if (phone.replace(/\D/g, '').length < 10) return { ok: false, error: 'Укажите корректный телефон' };
  if (city.length < 2) return { ok: false, error: 'Укажите город' };
  if (!DELIVERIES.includes(delivery)) return { ok: false, error: 'Выберите способ доставки' };
  if (!PAYMENTS.includes(payment)) return { ok: false, error: 'Выберите способ оплаты' };
  if (delivery !== 'pickup' && address.length < 4) return { ok: false, error: 'Укажите адрес доставки' };
  if (rawItems.length === 0 || rawItems.length > 20) return { ok: false, error: 'Корзина пуста или содержит слишком много позиций' };

  const items = [];
  let total = 0;

  for (const rawItem of rawItems) {
    const productId = cleanText(rawItem && rawItem.productId, 80);
    const product = productMap.get(productId);
    if (!product) return { ok: false, error: 'Товар не найден' };
    if (!product.inStock) return { ok: false, error: `Товар «${product.name}» закончился` };

    const qty = Number(rawItem.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) return { ok: false, error: 'Некорректное количество товара' };

    const size = cleanText(rawItem.size, 20);
    const color = cleanText(rawItem.color, 60);
    if (product.sizes.length > 0 && !product.sizes.includes(size)) return { ok: false, error: 'Выберите размер товара' };
    if (product.colors.length > 0 && !product.colors.includes(color)) return { ok: false, error: 'Выберите цвет товара' };

    items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      size: size || product.sizes[0] || 'ONE SIZE',
      color: color || product.colors[0] || '—',
      image: product.images[0] || '',
    });
    total += product.price * qty;
  }

  if (total <= 0 || total > 500000) return { ok: false, error: 'Некорректная сумма заказа' };

  return { ok: true, data: { name, phone, city, address, delivery, payment, comment, items, total } };
}

module.exports = async function handler(req, res) {
  try {
    const session = resolveSession(req);
    const url = new URL(req.url || '/', 'http://localhost');

    if (req.method === 'GET') {
      const all = url.searchParams.get('all') === '1';
      if (all && !session.isAdmin) return json(res, 403, { error: 'Доступ только для администратора' });
      const orders = await loadOrders();
      const list = all ? orders : orders.filter((order) => order.userId === session.user.id);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return json(res, 200, { orders: list, isAdmin: session.isAdmin });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'object' && req.body ? req.body : {};
      const validated = validateOrder(body);
      if (!validated.ok) return json(res, 400, { error: validated.error });

      const orders = await loadOrders();
      const maxNumber = orders.reduce((max, order) => Math.max(max, Number(order.number) || 1040), 1040);
      const now = new Date().toISOString();
      const order = {
        id: crypto.randomBytes(8).toString('hex'),
        number: maxNumber + 1,
        userId: session.user.id,
        customerName: validated.data.name,
        phone: validated.data.phone,
        city: validated.data.city,
        address: validated.data.address,
        delivery: validated.data.delivery,
        payment: validated.data.payment,
        comment: validated.data.comment,
        items: validated.data.items,
        total: validated.data.total,
        status: 'new',
        createdAt: now,
        updatedAt: now,
      };
      orders.push(order);
      await saveOrders(orders);

      const adminIds = parseAdminIds(process.env);
      if (adminIds.length > 0) {
        const text = `Новый заказ №${order.number} на ${order.total} ₽\n${order.customerName}, ${order.city}${order.address ? `, ${order.address}` : ''}\n${order.items.map((item) => `${item.name} × ${item.qty}`).join(', ')}`;
        callBotApi('sendMessage', { chat_id: adminIds[0], text }).catch(() => {});
      }

      return json(res, 201, { order });
    }

    if (req.method === 'PATCH') {
      if (!session.isAdmin) return json(res, 403, { error: 'Доступ только для администратора' });
      const body = typeof req.body === 'object' && req.body ? req.body : {};
      const id = cleanText(body.id, 80);
      const status = cleanText(body.status, 20);
      if (!id || !STATUSES.includes(status)) return json(res, 400, { error: 'Некорректный статус заказа' });

      const orders = await loadOrders();
      const order = orders.find((item) => item.id === id);
      if (!order) return json(res, 404, { error: 'Заказ не найден' });

      order.status = status;
      order.updatedAt = new Date().toISOString();
      await saveOrders(orders);

      if (order.userId !== 999000111) {
        callBotApi('sendMessage', {
          chat_id: order.userId,
          text: `Заказ №${order.number}: ${STATUS_LABEL[status]}`,
        }).catch(() => {});
      }

      return json(res, 200, { order });
    }

    res.setHeader('Allow', 'GET, POST, PATCH');
    return json(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    if (error.status) return json(res, error.status, { error: error.message });
    console.error('[orders] unexpected error:', error);
    return json(res, 500, { error: 'Внутренняя ошибка сервера' });
  }
};
