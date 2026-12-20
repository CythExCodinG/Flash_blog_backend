import amqp from 'amqplib';
import { buffer } from 'stream/consumers';
let channel;
export const connetRabbitMQ = async () => {
    try {
        const rabbitUrl = process.env.RABBITMQ_URL;
        const connection = rabbitUrl
            ? await amqp.connect(rabbitUrl)
            : await amqp.connect({
                protocol: "amqp",
                hostname: process.env.RABBITMQ_HOST || "localhost",
                port: Number(process.env.RABBITMQ_PORT) || 5672,
                username: process.env.RABBITMQ_USER || "admin",
                password: process.env.RABBITMQ_PASSWORD || "admin123"
            });
        channel = await connection.createChannel();
        console.log("RabbitMQ connected");
    }
    catch (error) {
        console.error("Failed to connect to RabbitMQ:", error);
    }
};
export const publishToQueue = async (queueName, message) => {
    if (!channel) {
        console.error("Rabbitmq channel is not intialized ");
        return;
    }
    await channel.assertQueue(queueName, { durable: true });
    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
        persistent: true
    });
};
export const invalidateChacheJob = async (cacheKeys) => {
    try {
        const message = {
            action: "invalidateCache",
            keys: cacheKeys
        };
        await publishToQueue("cache-invalidation", message);
        console.log("✅ chache invalidation job publish to rabbitmq");
    }
    catch (error) {
        console.error("❌ failed to publish chache :", error);
    }
};
//# sourceMappingURL=rabbitmq.js.map