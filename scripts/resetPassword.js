import connectDB from '../config/db.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const [,, email, newPassword] = process.argv;

if (!email || !newPassword) {
  console.error('Usage: node resetPassword.js <email> <newPassword>');
  process.exit(1);
}

const run = async () => {
  try {
    await connectDB();
    const hashed = await bcrypt.hash(newPassword, 10);
    const user = await User.findOneAndUpdate({ email }, { password: hashed }, { new: true });
    if (!user) {
      console.error('User not found');
      process.exit(2);
    }
    console.log(`Password for ${email} updated successfully.`);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(3);
  }
};

run();
