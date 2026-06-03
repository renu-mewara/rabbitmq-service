const express = require('express');
const amqplib = require('amqplib');
const app = express();
app.use(express.json());
let channel;
async function connectRabbitMQ() {
    const connection = await amqplib.connect('amqp://admin:admin123@localhost');
    channel = await connection.createChannel();
    // Topic exchange use karo
    await channel.assertExchange('app_exchange', 'topic', { durable: false });
    console.log('Producer connected to RabbitMQ');
}
app.post('/event', async (req, res) => {
    const { type, data } = req.body;
    const message = {
        ...data,
        eventId: Date.now().toString(),
        timestamp: new Date().toISOString()
    };
    // Type ke according routing key set karo
    channel.publish('app_exchange', type, Buffer.from(JSON.stringify(message)));
    console.log(`Event [${type}] sent to RabbitMQ:`, message);
    res.json({ success: true, type, eventId: message.eventId });
});
async function start() {
    await connectRabbitMQ();
    app.listen(3000, () => {
        console.log('Producer running on port 3000');
    });
}
start();