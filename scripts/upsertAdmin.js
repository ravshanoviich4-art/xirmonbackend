import connectDB from '../config/db.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const [,, email, plain] = process.argv;
if (!email || !plain) {
  console.error('Usage: node scripts/upsertAdmin.js <email> <password>');
  process.exit(1);
}

const run = async () => {
  try {
    await connectDB();
    const hashed = await bcrypt.hash(plain, 10);
    const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { password: hashed, name: 'Admin', role: 'admin' } },
      opts
    );
    if (!user) {
      console.error('Upsert failed');
      process.exit(2);
    }
    console.log('Upserted user:', user.email, 'id:', user._id.toString());
    process.exit(0);
  } catch (err) {
    console.error('Error upserting user:', err.message || err);
    process.exit(3);
  }
};

run();
