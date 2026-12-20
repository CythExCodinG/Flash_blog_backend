import mongoose from "mongoose";

const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL as string);
    console.log("Connected to mongo db");
  } catch (error) {
    console.error("MongoDB connection error:", error);
  }
};

export default connectDb;