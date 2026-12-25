const crypto = require('node:crypto');

/**
 * Validate Telegram WebApp initData.
 * Algorithm: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 * secret_key = HMAC_SHA256(bot_token, key="WebAppData")
 * hash = HMAC_SHA256(data_check_string, secret_key), all fields except `hash` sorted alphabetically.
 */
function verifyInitData(initData, botToken, maxAgeSeconds = 86400) {
  if (!initData || !botToken) return null;

  let params;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return null;
  }

  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/i.test(hash)) return null;

  const pairs = [];
  for (const [key, value] of params.entries()) {
    if (key === 'hash') continue;
    pairs.push(`${key}=${value}`);
  }
  pairs.sort();
  const dataCheckString = pairs.join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calculated = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  const a = Buffer.from(calculated, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  const authDate = Number(params.get('auth_date') || 0);
  if (!authDate || Math.floor(Date.now() / 1000) - authDate > maxAgeSeconds) return null;

  let user;
  try {
    user = JSON.parse(params.get('user') || 'null');
  } catch {
    return null;
  }
  if (!user || typeof user.id !== 'number') return null;

  return user;
}

function parseAdminIds(env = process.env) {
  return String(env.ADMIN_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

/**
 * Resolve the current user:
 * - inside Telegram: strict initData validation (signature + auth_date);
 * - in a regular browser: demo user, only while DEMO_MODE !== 'false'.
 */
function resolveSession(req, env = process.env) {
  const initData = String((req.headers && req.headers['x-telegram-init-data']) || '');

  if (initData) {
    if (!env.BOT_TOKEN) throw httpError(503, 'BOT_TOKEN is not configured on the server');
    const maxAge = Number(env.INIT_DATA_MAX_AGE || 86400);
    const user = verifyInitData(initData, env.BOT_TOKEN, Number.isFinite(maxAge) ? maxAge : 86400);
    if (!user) throw httpError(401, 'Invalid Telegram initData');
    return {
      user: {
        id: user.id,
        first_name: String(user.first_name || 'Гость'),
        last_name: user.last_name ? String(user.last_name) : undefined,
        username: user.username ? String(user.username) : undefined,
        photo_url: user.photo_url ? String(user.photo_url) : undefined,
      },
      isAdmin: parseAdminIds(env).includes(String(user.id)),
      demo: false,
    };
  }

  if (env.DEMO_MODE === 'false') throw httpError(401, 'Telegram initData required');

  return {
    user: {
      id: 999000111,
      first_name: 'Тагир',
      last_name: undefined,
      username: 'demo_preview',
      photo_url: undefined,
    },
    isAdmin: true,
    demo: true,
  };
}

async function callBotApi(method, payload, env = process.env) {
  if (!env.BOT_TOKEN) return null;
  try {
    const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(6000),
    });
    const data = await response.json().catch(() => null);
    return data && data.ok ? data.result : null;
  } catch {
    return null;
  }
}

module.exports = { verifyInitData, parseAdminIds, resolveSession, callBotApi };
