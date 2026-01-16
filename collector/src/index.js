import pino from 'pino';
import { createProducer } from './producer.js';
import { generateMockEvent } from './mock.js';
import { crawlOnce } from './crawl.js';
import { getConfig } from './config.js';

const log = pino({ level: process.env.LOG_LEVEL || 'info' });

async function main() {
  const cfg = getConfig();
  const producer = await createProducer(cfg);

  log.info({ cfg }, 'collector started');

  while (true) {
    const started = Date.now();
    try {
      const event = cfg.mockMode ? generateMockEvent() : await crawlOnce(cfg);
      await producer.send({
        topic: cfg.topic,
        messages: [{ key: event.video_id || 'event', value: JSON.stringify(event) }],
      });
      log.info({ event }, 'event published');
    } catch (err) {
      log.error({ err }, 'collector loop error');
    }

    const elapsed = Date.now() - started;
    const waitMs = Math.max(0, cfg.intervalMs - elapsed);
    await new Promise((r) => setTimeout(r, waitMs));
  }
}

main().catch((err) => {
  log.error({ err }, 'fatal');
  process.exit(1);
});
