// celestia-backend/dbFix.js
require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');
const Product = require('./models/Product');

async function fixDb() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // 1. Rename category "Shoes" to "Footwear" if it exists, and fix its slug to "footwear"
  const shoesCat = await Category.findOne({ name: 'Shoes' });
  if (shoesCat) {
    console.log('Found "Shoes" category, renaming to "Footwear"...');
    shoesCat.name = 'Footwear';
    shoesCat.slug = 'footwear';
    await shoesCat.save();
  }

  // Also fix slug for "Footwear" category if it has the long slug
  const footwearCat = await Category.findOne({ name: 'Footwear' });
  if (footwearCat && footwearCat.slug !== 'footwear') {
    console.log('Normalising "Footwear" category slug to "footwear"...');
    footwearCat.slug = 'footwear';
    await footwearCat.save();
  }

  // 2. Fix the "Pearl Necklace" product slug in MongoDB using updateOne to bypass category cast validation
  const pearlNecklace = await Product.findOne({ name: 'Pearl Necklace' });
  if (pearlNecklace) {
    if (pearlNecklace.slug !== 'pearl-necklace') {
      console.log(`Updating Pearl Necklace slug from "${pearlNecklace.slug}" to "pearl-necklace"...`);
      await Product.updateOne({ _id: pearlNecklace._id }, { $set: { slug: 'pearl-necklace' } });
    }
  }

  // 3. Map raw 'isNew' values in database to Mongoose's 'isNewArrival' schema field
  const rawProducts = await mongoose.connection.db.collection('products').find({}).toArray();
  let updatedCount = 0;
  for (const rawP of rawProducts) {
    if (rawP.isNew === true) {
      await Product.updateOne({ _id: rawP._id }, { $set: { isNewArrival: true } });
      updatedCount++;
    }
  }
  console.log(`Updated isNewArrival field for ${updatedCount} products`);

  // 4. Run migration of product category names -> ObjectIds
  const categories = await Category.find({});
  const nameToId = Object.fromEntries(categories.map(c => [c.name, c._id]));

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

  const products = await Product.find({});
  let migrated = 0;
  let skipped = 0;

  for (const p of products) {
    // Determine category name. The raw field may already be an ObjectId or it could still be a string name.
    // If it's an ObjectId that matches a category, it is already migrated.
    let catName = slugToCategory[p.slug];
    
    // If slug matches, try to find the category ID
    let catId = catName && nameToId[catName];
    
    if (catId) {
      await Product.updateOne({ _id: p._id }, { $set: { category: catId } });
      migrated++;
    } else {
      console.warn(`Skipped "${p.name}" (slug: ${p.slug}) — no mapping found`);
      skipped++;
    }
  }

  console.log(`✅ Category Migration: ${migrated} products migrated, ${skipped} skipped`);
  await mongoose.disconnect();
}

fixDb().catch(err => { console.error(err); process.exit(1); });
