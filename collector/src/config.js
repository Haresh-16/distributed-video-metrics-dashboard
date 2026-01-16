export function getConfig() {
  return {
    broker: process.env.KAFKA_BROKER || 'kafka:9092',
    topic: process.env.KAFKA_TOPIC || 'video_events',
    clientId: process.env.COLLECTOR_CLIENT_ID || 'collector',
    mockMode: (process.env.MOCK_MODE || 'true').toLowerCase() === 'true',
    intervalMs: parseInt(process.env.COLLECTOR_INTERVAL_MS || '500', 10),
    seedUrls: (process.env.COLLECTOR_SEED_URLS || 'https://example.com').split('\n').filter(Boolean),
  };
}
