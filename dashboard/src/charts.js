import * as d3 from 'd3';

export function renderLineChart({ el, data, xKey, yKey, yLabel, color = '#2563eb' }) {
  el.innerHTML = '';
  const width = el.clientWidth || 760;
  const height = 260;
  const margin = { top: 20, right: 20, bottom: 40, left: 50 };

  const svg = d3
    .select(el)
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  const parseTime = d3.isoParse;
  const values = data
    .map((d) => ({ ...d, _x: parseTime(d[xKey]) }))
    .filter((d) => d._x);

  const x = d3
    .scaleTime()
    .domain(d3.extent(values, (d) => d._x))
    .range([margin.left, width - margin.right]);

  const y = d3
    .scaleLinear()
    .domain([0, d3.max(values, (d) => d[yKey]) || 1])
    .nice()
    .range([height - margin.bottom, margin.top]);

  const line = d3
    .line()
    .x((d) => x(d._x))
    .y((d) => y(d[yKey]));

  svg
    .append('path')
    .datum(values)
    .attr('fill', 'none')
    .attr('stroke', color)
    .attr('stroke-width', 2)
    .attr('d', line);

  svg
    .append('g')
    .attr('transform', `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(6));

  svg
    .append('g')
    .attr('transform', `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(5));

  svg
    .append('text')
    .attr('x', margin.left)
    .attr('y', 14)
    .attr('fill', '#111827')
    .attr('font-size', 12)
    .text(yLabel);
}
