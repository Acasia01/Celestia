const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// POST /api/orders
router.post('/', optionalAuth, async (req, res) => {
  const { items, shipping, paymentMethod = 'card' } = req.body;
  if (!items?.length) throw new AppError('No order items', 400);

  // Validate stock and build order items
  const orderItems = [];
  let itemsPrice = 0;
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) throw new AppError(`Product ${item.productId} not found`, 404);
    const variant = product.variants.find((v) => v.size === item.size);
    if (!variant || variant.stock < item.qty) {
      throw new AppError(`Insufficient stock for ${product.name} (${item.size})`, 400);
    }
    orderItems.push({
      product: product._id, name: product.name, emoji: product.emoji,
      size: item.size, qty: item.qty, price: product.price, image: product.images?.[0] || '',
    });
    itemsPrice += product.price * item.qty;
  }

  const shippingPrice = itemsPrice >= 4999 ? 0 : 199;
  const taxPrice = Math.round(itemsPrice * 0.18);
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const order = await Order.create({
    user: req.user?._id,
    guestEmail: !req.user ? shipping.email : undefined,
    items: orderItems, shipping, paymentMethod,
    itemsPrice, shippingPrice, taxPrice, totalPrice,
  });

  // Deduct stock
  for (const item of items) {
    await Product.updateOne(
      { _id: item.productId, 'variants.size': item.size },
      { $inc: { 'variants.$.stock': -item.qty } }
    );
  }

  res.status(201).json({ order });
});

// GET /api/orders/my
router.get('/my', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new AppError('Order not found', 404);
  if (order.user?._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized', 403);
  }
  res.json({ order });
});

// GET /api/orders (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = status ? { status } : {};
  const orders = await Order.find(query)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));
  const total = await Order.countDocuments(query);
  res.json({ orders, total });
});

// PATCH /api/orders/:id/status (admin)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  const { status, trackingNumber } = req.body;
  const update = { status };
  if (status === 'delivered') update.deliveredAt = new Date();
  if (trackingNumber) update.trackingNumber = trackingNumber;
  const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!order) throw new AppError('Order not found', 404);
  res.json({ order });
});

module.exports = router;