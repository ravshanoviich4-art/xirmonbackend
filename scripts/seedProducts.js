import connectDB from '../config/db.js';
import Brand from '../models/Brand.js';
import Product from '../models/product.js';

const run = async () => {
  try {
    await connectDB();
    const brands = await Brand.find();
    if (brands.length === 0) {
      console.log('No brands found to create products for. Run /api/admins/seed first.');
      process.exit(0);
    }

    const docs = brands.map((b, i) => ({
      name: `${b.name} Demo Product`,
      brand: b._id,
      price: (i + 1) * 10 + 9.99,
      weight: 5 + i,
      productType: 'Ring',
      description: `Demo product for ${b.name}`,
      images: [`https://picsum.photos/seed/${i + 20}/400/300`],
    }));

    const res = await Product.insertMany(docs);
    console.log('Inserted products:', res.length);
    process.exit(0);
  } catch (err) {
    console.error('Seed products error:', err.message || err);
    process.exit(1);
  }
};

run();
