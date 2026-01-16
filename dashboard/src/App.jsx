import { useEffect, useMemo, useRef, useState } from 'react'
import { fetchSeries, fetchSummary } from './api'
import { renderLineChart } from './charts'

export default function App() {
  const [minutes, setMinutes] = useState(60)
  const [summary, setSummary] = useState(null)
  const [series, setSeries] = useState([])
  const [error, setError] = useState('')

  const throughputEl = useRef(null)
  const successEl = useRef(null)

  const prettyRate = useMemo(() => {
    if (!summary) return '—'
    return `${(summary.success_rate * 100).toFixed(1)}%`
  }, [summary])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setError('')
        const [s, t] = await Promise.all([fetchSummary(minutes), fetchSeries(minutes)])
        if (cancelled) return
        setSummary(s)
        setSeries(t.series || [])
      } catch (e) {
        if (cancelled) return
        setError(String(e.message || e))
      }
    }

    load()
    const id = setInterval(load, 2000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [minutes])

  useEffect(() => {
    if (!throughputEl.current || series.length === 0) return
    renderLineChart({
      el: throughputEl.current,
      data: series,
      xKey: 'ts',
      yKey: 'throughput',
      yLabel: 'Throughput (events/min)',
      color: '#2563eb',
    })
  }, [series])

  useEffect(() => {
    if (!successEl.current || series.length === 0) return
    renderLineChart({
      el: successEl.current,
      data: series.map((d) => ({ ...d, success_rate: d.success_rate * 100 })),
      xKey: 'ts',
      yKey: 'success_rate',
      yLabel: 'Success rate (%)',
      color: '#16a34a',
    })
  }, [series])

  return (
    <div className="container">
      <header className="header">
        <h1>Distributed Video Metrics Dashboard</h1>
        <div className="controls">
          <label>
            Window
            <select value={minutes} onChange={(e) => setMinutes(parseInt(e.target.value, 10))}>
              <option value={15}>15m</option>
              <option value={60}>60m</option>
              <option value={180}>3h</option>
            </select>
          </label>
        </div>
      </header>

      {error ? <div className="error">{error}</div> : null}

      <section className="cards">
        <div className="card">
          <div className="label">Events</div>
          <div className="value">{summary ? summary.total_events : '—'}</div>
        </div>
        <div className="card">
          <div className="label">Success rate</div>
          <div className="value">{prettyRate}</div>
        </div>
        <div className="card">
          <div className="label">p95 duration</div>
          <div className="value">{summary?.duration_ms_p95 ? `${Math.round(summary.duration_ms_p95)} ms` : '—'}</div>
        </div>
      </section>

      <section className="grid">
        <div className="panel">
          <h2>Throughput</h2>
          <div ref={throughputEl} className="chart" />
        </div>
        <div className="panel">
          <h2>Success rate</h2>
          <div ref={successEl} className="chart" />
        </div>
      </section>

      <footer className="footer">
        Collector defaults to MOCK_MODE=true so the system produces events immediately after startup.
      </footer>
    </div>
  )
}
