const router = require('express').Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const { protect, optionalAuth } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// POST /api/payment/create-intent
router.post('/create-intent', optionalAuth, async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.totalPrice * 100), // paise
    currency: 'inr',
    metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
  });

  order.stripePaymentIntentId = paymentIntent.id;
  await order.save();

  res.json({ clientSecret: paymentIntent.client_secret });
});

// POST /api/payment/create-checkout-session  (Stripe hosted checkout)
router.post('/create-checkout-session', optionalAuth, async (req, res) => {
  const { items, shipping } = req.body;

  const lineItems = items.map((item) => ({
    price_data: {
      currency: 'inr',
      product_data: { name: item.name, description: `Size: ${item.size}` },
      unit_amount: Math.round(item.price * 100),
    },
    quantity: item.qty,
  }));

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: lineItems,
    mode: 'payment',
    success_url: `${process.env.CLIENT_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/checkout`,
    customer_email: shipping?.email,
    metadata: { items: JSON.stringify(items), shipping: JSON.stringify(shipping) },
  });

  res.json({ url: session.url, sessionId: session.id });
});

// GET /api/payment/session/:sessionId  — verify after redirect
router.get('/session/:sessionId', async (req, res) => {
  const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
  res.json({ session });
});

// POST /api/payment/webhook  — Stripe events
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const pi = event.data.object;
      await Order.findOneAndUpdate(
        { stripePaymentIntentId: pi.id },
        { isPaid: true, paidAt: new Date(), status: 'processing' }
      );
      break;
    }
    case 'checkout.session.completed': {
      const session = event.data.object;
      await Order.findOneAndUpdate(
        { stripeSessionId: session.id },
        { isPaid: true, paidAt: new Date(), status: 'processing' }
      );
      break;
    }
    case 'payment_intent.payment_failed': {
      const pi = event.data.object;
      console.error('Payment failed for intent:', pi.id);
      break;
    }
  }
  res.json({ received: true });
});

module.exports = router;