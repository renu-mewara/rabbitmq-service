const amqplib = require('amqplib');

async function start() {
    const connection = await amqplib.connect('amqp://admin:admin123@localhost');
    const channel = await connection.createChannel();
    
    await channel.assertExchange('orders', 'fanout', { durable: false });
    const q = await channel.assertQueue('', { exclusive: true });
    await channel.bindQueue(q.queue, 'orders', '');
    
    console.log('Ingest Service ready - consuming from RabbitMQ...');
    
    channel.consume(q.queue, (msg) => {
        const order = JSON.parse(msg.content.toString());
        console.log('Ingest Service received from RabbitMQ:', order);
    }, { noAck: true });
}

start();