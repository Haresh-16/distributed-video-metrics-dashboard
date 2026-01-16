import puppeteer from 'puppeteer';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function crawlOnce(cfg) {
  const url = pickRandom(cfg.seedUrls);
  const started = Date.now();

  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Minimal metadata extraction that works broadly.
    const title = await page.title();

    return {
      ts: new Date().toISOString(),
      source: 'collector',
      video_id: title ? title.slice(0, 120).replace(/\s+/g, '_') : `page_${Date.now()}`,
      url,
      success: true,
      duration_ms: Date.now() - started,
      error: '',
    };
  } catch (err) {
    return {
      ts: new Date().toISOString(),
      source: 'collector',
      video_id: `error_${Date.now()}`,
      url,
      success: false,
      duration_ms: Date.now() - started,
      error: String(err?.message || err),
    };
  } finally {
    await browser.close();
  }
}
