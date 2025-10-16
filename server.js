require('dotenv').config();
const express = require('express');
const axios = require('axios');
const redis = require('./redisClient');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const CATALOG_BASE_URL = process.env.CATALOG_BASE_URL || 'http://localhost:4000/api/catalog';
const cartKey = (userId) => `cart:${userId}`;

app.get('/health', (_req, res) => res.json({ ok: true, service: 'cart', ts: Date.now() }));

app.get('/cart/:userId', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const entries = await redis.hgetall(cartKey(userId));
    const items = Object.entries(entries).map(([sku, qty]) => ({ sku, qty: Number(qty) }));
    res.json({ userId, items });
  } catch (e) { next(e); }
});

app.post('/cart/:userId/items', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { sku, qty } = req.body;
    if (!sku || !qty) return res.status(400).json({ message: 'sku y qty son requeridos' });
    if (Number(qty) <= 0) return res.status(400).json({ message: 'qty debe ser > 0' });
    // (Opcional) validar contra catálogo:
    // await axios.get(`${CATALOG_BASE_URL}/products`, { params: { q: sku } });
    await redis.hincrby(cartKey(userId), sku, Number(qty));
    res.status(201).json({ userId, cart: await redis.hgetall(cartKey(userId)) });
  } catch (e) { next(e); }
});

app.delete('/cart/:userId/items/:sku', async (req, res, next) => {
  try {
    const { userId, sku } = req.params;
    const removed = await redis.hdel(cartKey(userId), sku);
    if (!removed) return res.status(404).json({ message: 'SKU no estaba en el carrito' });
    res.json({ userId, cart: await redis.hgetall(cartKey(userId)) });
  } catch (e) { next(e); }
});

app.post('/cart/:userId/checkout', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const key = cartKey(userId);
    const cart = await redis.hgetall(key);
    if (!Object.keys(cart).length) return res.status(400).json({ message: 'Carrito vacío' });
    // Aquí podrías consultar catálogo / stock real
    await redis.del(key);
    res.json({ message: 'Checkout OK', userId, items: cart });
  } catch (e) { next(e); }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Error interno' });
});

app.listen(PORT, () => console.log(`Cart service on :${PORT}`));
