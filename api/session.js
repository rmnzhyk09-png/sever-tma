const { resolveSession } = require('./_lib/telegram');

function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { error: 'Method not allowed' });
  }
  try {
    const session = resolveSession(req);
    return json(res, 200, {
      ...session,
      botUsername: process.env.BOT_USERNAME || '',
    });
  } catch (error) {
    return json(res, error.status || 500, { error: error.status ? error.message : 'Internal server error' });
  }
};
