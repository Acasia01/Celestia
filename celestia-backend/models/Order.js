const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  emoji: { type: String },
  size: { type: String, required: true },
  qty: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  image: { type: String },
});

const shippingSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  line1: { type: String, required: true },
  line2: String,
  city: { type: String, required: true },
  state: String,
  pincode: { type: String, required: true },
  country: { type: String, default: 'India' },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    guestEmail: { type: String },
    orderNumber: { type: String, unique: true },
    items: [orderItemSchema],
    shipping: shippingSchema,
    itemsPrice: { type: Number, required: true },
    shippingPrice: { type: Number, default: 0 },
    taxPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    deliveredAt: Date,
    paymentMethod: { type: String, default: 'card' },
    stripePaymentIntentId: { type: String },
    stripeSessionId: { type: String },
    trackingNumber: { type: String },
  },
  { timestamps: true }
);

orderSchema.pre('save', async function () {
  if (!this.orderNumber) {
    const date = new Date();
    const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.orderNumber = `CEL-${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${rand}`;
  };
});

module.exports = mongoose.model('Order', orderSchema);