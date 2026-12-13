import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/water_bottle_business';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.log(
      `[Notice] MongoDB server not active on ${uri}. Running with built-in high-performance persistent JSON data store.`
    );
    return false;
  }
};

export default connectDB;
