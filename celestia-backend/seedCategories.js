require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');

const categories = [
  { name: 'Clothing',    slug: 'clothing',    isFeatured: true,  isActive: true },
  { name: 'Jewellery',   slug: 'jewellery',   isFeatured: true,  isActive: true },
  { name: 'Accessories', slug: 'accessories', isFeatured: false, isActive: true },
  { name: 'Bags',        slug: 'bags',        isFeatured: true,  isActive: true },
  { name: 'Footwear',    slug: 'footwear',    isFeatured: false, isActive: true },
  { name: 'Beauty',      slug: 'beauty',      isFeatured: false, isActive: true },
  { name: 'Fragrance',   slug: 'fragrance',   isFeatured: false, isActive: true },
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected');
  await Category.deleteMany({});
  const inserted = await Category.insertMany(categories);
  console.log(`Inserted ${inserted.length} categories`);
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });