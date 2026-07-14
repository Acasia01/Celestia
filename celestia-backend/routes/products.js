const router = require('express').Router();
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');
const upload = require('../middleware/upload');

// GET /api/products/featured  — must be BEFORE /:slug route
router.get('/featured', async (req, res) => {
  const products = await Product.find({ isActive: true, isFeatured: true }).populate('category').limit(8);
  res.json({ products });
});

// GET /api/products  — list with filters
router.get('/', async (req, res) => {
  const {
    category, search, sort = 'createdAt', order = 'desc',
    page = 1, limit = 20, minPrice, maxPrice, tag,
  } = req.query;

  const query = { isActive: true };

  // FIX: category param is a name string, but Product.category is an ObjectId ref.
  // Resolve the name → _id before querying.
  if (category && category !== 'All') {
    const Category = require('../models/Category');
    const cat = await Category.findOne({ name: category });
    if (cat) {
      query.category = cat._id;
    } else {
      // No matching category → return empty result immediately
      return res.json({ products: [], total: 0, page: 1, pages: 0 });
    }
  }

  if (minPrice || maxPrice) query.price = {};
  if (minPrice) query.price.$gte = Number(minPrice);
  if (maxPrice) query.price.$lte = Number(maxPrice);
  if (tag === 'new') query.isNewArrival = true;
  if (tag === 'featured') query.isFeatured = true;
  if (search) query.$text = { $search: search };

  const sortObj = {};
  if (search) sortObj.score = { $meta: 'textScore' };
  sortObj[sort] = order === 'asc' ? 1 : -1;

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(query).populate('category').sort(sortObj).skip(skip).limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.json({ products, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

// GET /api/products/:slug
router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate('category');
  if (!product) throw new AppError('Product not found', 404);
  res.json({ product });
});

// POST /api/products/:id/reviews
router.post('/:id/reviews', protect, async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) throw new AppError('You already reviewed this product', 400);
  product.reviews.push({ user: req.user._id, name: req.user.name, rating: Number(rating), comment });
  await product.save();
  res.status(201).json({ message: 'Review added', product });
});

// ── Admin routes ──────────────────────────────────────────
router.post('/', protect, adminOnly, upload.array('images', 5), async (req, res) => {
  const imageUrls = req.files?.map((file) => `/uploads/${file.filename}`) || [];

  const product = await Product.create({
    ...req.body,
    ...(imageUrls.length > 0 && { images: imageUrls }),
  });

  res.status(201).json({ product });
});

// PATCH /api/products/:id (admin)
router.patch('/:id', protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  if (!product) throw new AppError('Product not found', 404);
  res.json({ product });
});

// DELETE /api/products/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) throw new AppError('Product not found', 404);
  res.json({ message: 'Product deactivated' });
});

module.exports = router;