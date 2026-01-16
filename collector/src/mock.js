function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMockEvent() {
  const ts = new Date().toISOString();
  const success = Math.random() > 0.08;
  const duration_ms = success ? randInt(200, 1200) : randInt(200, 2000);

  return {
    ts,
    source: 'collector',
    video_id: `mock_${Date.now()}_${randInt(1, 9999)}`,
    url: 'mock://video',
    success,
    duration_ms,
    error: success ? '' : 'mock_failure',
  };
}
