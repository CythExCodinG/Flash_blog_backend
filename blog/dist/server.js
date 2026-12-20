import express from "express";
import dotenv from "dotenv";
import blogRoutes from './routes/blog.js';
import { createClient } from "redis";
import cors from "cors";
import { startCacheConsumer } from "./utils/consumer.js";
dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
const port = process.env.PORT || 5002;
export const client = createClient({
    url: process.env.REDIS_URL,
    socket: {
        reconnectStrategy: (retries) => {
            if (retries >= 2) {
                return new Error("Max Redis reconnect attempts reached");
            }
            return 1000;
        },
    },
});
let loggedRedisError = false;
client.on("error", (err) => {
    if (!loggedRedisError) {
        loggedRedisError = true;
        console.error("Redis client error:", err.message);
    }
});
if (process.env.REDIS_URL) {
    try {
        await client.connect();
        console.log("Connected to redis client");
    }
    catch (error) {
        console.error("Redis unavailable — serving directly from database:", error.message);
    }
}
else {
    console.log("REDIS_URL not set — serving directly from database");
}
startCacheConsumer();
app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "blog" });
});
app.use("/app/v1", blogRoutes);
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
//# sourceMappingURL=server.js.map