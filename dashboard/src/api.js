export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

export async function fetchSummary(minutes = 60) {
  const res = await fetch(`${API_BASE}/api/metrics/summary?minutes=${minutes}`);
  if (!res.ok) throw new Error(`summary fetch failed: ${res.status}`);
  return res.json();
}

export async function fetchSeries(minutes = 60) {
  const res = await fetch(`${API_BASE}/api/metrics/timeseries?minutes=${minutes}`);
  if (!res.ok) throw new Error(`series fetch failed: ${res.status}`);
  return res.json();
}
