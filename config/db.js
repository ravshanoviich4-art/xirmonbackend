import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(
      "mongodb+srv://ravshanoviich4_db_user:all54321@xirmoncluster.o5jkcjn.mongodb.net/xirmonDB?appName=xirmoncluster"
    );
    console.log("✅ MongoDB muvaffaqiyatli ulandi!");
  } catch (err) {
    console.error("❌ MongoDB xatosi:", err.message);
    process.exit(1);
  }
};

export default connectDB;
