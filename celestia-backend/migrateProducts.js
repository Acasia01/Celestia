// celestia-backend/migrateProducts.js
require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');
const Product = require('./models/Product');

// Map every product slug → its category name (from the seed data)
const slugToCategory = {
  'oversized-rose-camo-hoodie':   'Clothing',
  'blush-cargo-parachute-pants':  'Clothing',
  'celestia-graphic-crop-tee':    'Clothing',
  'velvet-bomber-rose-edition':   'Clothing',
  'nova-statement-ring-set':      'Jewellery',
  'rose-quartz-choker':           'Jewellery',
  'celestia-ear-stack-bundle':    'Jewellery',
  'chunky-y2k-layered-chain':     'Jewellery',
  'satin-bow-hair-set':           'Accessories',
  'blush-logo-cap':               'Accessories',
  'y2k-tinted-lens-sunglasses':   'Accessories',
  'rose-mini-shoulder-bag':       'Bags',
  'quilted-crossbody-blush':      'Bags',
  'butterfly-mule-heels':         'Footwear',
  'platform-mary-jane':           'Footwear',
  'glow-tinted-lip-oil':          'Beauty',
  'cloud-skin-face-mist':         'Beauty',
  'celestia-body-gloss':          'Beauty',
  'velvet-rose-edp':              'Fragrance',
  'blush-oud-parfum':             'Fragrance',
  'pearl-necklace':               'Jewellery',
};

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const categories = await Category.find({});
  const nameToId = Object.fromEntries(categories.map(c => [c.name, c._id]));

  const products = await Product.find({});
  let fixed = 0, skipped = 0;

  for (const p of products) {
    const catName = slugToCategory[p.slug];
    const catId   = catName && nameToId[catName];

    if (catId) {
      await Product.findByIdAndUpdate(p._id, { category: catId });
      fixed++;
    } else {
      console.warn(`Skipped "${p.name}" (slug: ${p.slug}) — no mapping found`);
      skipped++;
    }
  }

  console.log(`✅ Migrated ${fixed} products, skipped ${skipped}`);
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });