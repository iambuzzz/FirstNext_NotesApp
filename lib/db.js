import mongoose from "mongoose";
let isConnected = false;
async function dbConnect() {
  if (isConnected) {
    console.log("Database already connected");
    return;
  }
  try {
    const db = await mongoose.connect(process.env.MONGODB_URI);
    isConnected = db.connections[0].readyState === 1;
    console.log("Database connected:", db.connections[0].name);
  } catch (error) {
    console.error("Database connection error:", error);
    throw error;
  }
}
export default dbConnect;
