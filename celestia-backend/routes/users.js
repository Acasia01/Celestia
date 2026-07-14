const router = require('express').Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// GET /api/users/profile
router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist', 'name price emoji slug category images');
  res.json({ user });
});

// PATCH /api/users/profile
router.patch('/profile', protect, async (req, res) => {
  const allowed = ['name', 'avatar'];
  const updates = {};
  allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ user });
});

// POST /api/users/wishlist/:productId
router.post('/wishlist/:productId', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  const pid = req.params.productId;
  const idx = user.wishlist.indexOf(pid);
  if (idx > -1) {
    user.wishlist.splice(idx, 1);
  } else {
    user.wishlist.push(pid);
  }
  await user.save();
  await user.populate('wishlist', 'name price emoji slug category images');
  res.json({ wishlist: user.wishlist });
});

// POST /api/users/addresses
router.post('/addresses', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ addresses: user.addresses });
});

// DELETE /api/users/addresses/:addressId
router.delete('/addresses/:addressId', protect, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { addresses: { _id: req.params.addressId } },
  });
  res.json({ message: 'Address removed' });
});

// ── Admin ──────────────────────────────────────────
// GET /api/users  (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const users = await User.find()
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));
  const total = await User.countDocuments();
  res.json({ users, total });
});

// DELETE /api/users/:id  (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new AppError('Cannot delete your own account', 400);
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

module.exports = router;