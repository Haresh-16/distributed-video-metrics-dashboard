import { Kafka } from 'kafkajs';

export async function createProducer(cfg) {
  const kafka = new Kafka({
    clientId: cfg.clientId,
    brokers: [cfg.broker],
    retry: { retries: 10 },
  });

  const producer = kafka.producer();
  await producer.connect();
  return producer;
}
