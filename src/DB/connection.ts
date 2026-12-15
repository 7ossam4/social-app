import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/social-app");
    console.log("DB connected successfully");
  } catch (error) {
    console.log("DB connection failed", (error as Error).message);
  }
};

export default connectDB;
