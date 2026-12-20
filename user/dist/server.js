import express from "express";
import dotenv from "dotenv";
import connectDb from "./utils/db.js";
import userRoutes from './routes/user.js';
import { v2 as cloudinary } from 'cloudinary';
import cors from 'cors';
dotenv.config();
cloudinary.config({
    cloud_name: process.env.Cloud_Name,
    api_key: process.env.Cloud_Api_Key,
    api_secret: process.env.Cloud_Api_Secret
});
const app = express();
app.use(express.json());
app.use(cors());
const port = process.env.PORT || 5000;
connectDb();
app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "user" });
});
app.use("/app/v1", userRoutes);
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
//# sourceMappingURL=server.js.map