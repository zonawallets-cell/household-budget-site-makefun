// HomeLedger charts: donut, planned-vs-spent bars, weekly trend line.
// All charts render as inline SVG strings — no libraries, no network.

const DONUT_COLORS = ['#1d4d3b', '#e8a13a', '#2e7d6b', '#5b8fa8', '#8a5a7a', '#b9b2a4'];

// segments: [{label, value, color?}] — draws a ring, centre shows centerPct (share of plan spent).
export function donutChart(segments, size, centerPct) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = segments.map((seg, i) => {
    const frac = seg.value / total;
    const len = Math.max(frac * circ - 2, 0.5);
    const color = seg.color || DONUT_COLORS[i % DONUT_COLORS.length];
    const out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="26" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" />';
    offset += frac * circ;
    return out;
  }).join('');
  const pctText = Math.round(centerPct * 100) + '%';
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" role="img" aria-label="Donut chart of spending by category">' +
    '<title>Donut chart of spending by category</title>' +
    '<g transform="rotate(-90 ' + cx + ' ' + cy + ')">' + arcs + '</g>' +
    '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="30" font-weight="700" fill="#14382b">' + pctText + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="12" fill="#5a6b60">of budget spent</text>' +
    '</svg>';
}

// rows: [{label, planned, spent}] — green spent bar, dark tick marks the planned amount,
// red bar when spent runs over planned.
export function barChart(rows) {
  const max = Math.max.apply(null, rows.map((r) => Math.max(r.planned, r.spent, 1)));
  const w = 560;
  const rowH = 34;
  const h = rows.length * rowH + 8;
  const labelW = 130;
  const barW = w - labelW - 90;
  const parts = ['<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Planned versus spent by category">'];
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const spentW = Math.max((r.spent / max) * barW, 2);
    const planX = labelW + (r.planned / max) * barW;
    const over = r.spent > r.planned;
    parts.push('<text x="0" y="' + (y + 15) + '" font-size="12" fill="#243b30">' + escapeXml(r.label) + '</text>');
    parts.push('<rect x="' + labelW + '" y="' + y + '" width="' + spentW.toFixed(1) + '" height="16" rx="3" fill="' + (over ? '#b3402e' : '#2e7d6b') + '" />');
    parts.push('<line x1="' + planX.toFixed(1) + '" y1="' + (y - 3) + '" x2="' + planX.toFixed(1) + '" y2="' + (y + 19) + '" stroke="#14382b" stroke-width="2" />');
    parts.push('<text x="' + (w - 84) + '" y="' + (y + 15) + '" font-size="12" fill="#243b30" text-anchor="end">$' + Math.round(r.spent).toLocaleString('en-US') + ' / $' + Math.round(r.planned).toLocaleString('en-US') + '</text>');
  });
  parts.push('</svg>');
  return parts.join('');
}

// points: [{label, value}] — weekly line chart. Labels are clamped so first/last
// dots never clip at the SVG edges.
export function trendChart(points) {
  const w = 560;
  const h = 190;
  const padL = 34;
  const padR = 34;
  const padT = 24;
  const padB = 26;
  const max = Math.max.apply(null, points.map((p) => p.value).concat([1]));
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const xs = points.map((_, i) => padL + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw));
  const ys = points.map((p) => padT + ih - (p.value / max) * ih);
  const line = xs.map((x, i) => (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + ys[i].toFixed(1)).join(' ');
  const parts = ['<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Weekly spending trend">'];
  parts.push('<line x1="' + padL + '" y1="' + (padT + ih) + '" x2="' + (w - padR) + '" y2="' + (padT + ih) + '" stroke="#d8cfba" stroke-width="1" />');
  parts.push('<path d="' + line + '" fill="none" stroke="#1d4d3b" stroke-width="2.5" stroke-linejoin="round" />');
  points.forEach((p, i) => {
    const x = xs[i];
    const y = ys[i];
    const label = '$' + Math.round(p.value).toLocaleString('en-US');
    const lx = Math.max(8, Math.min(w - 8, x));
    const anchor = i === 0 ? 'start' : (i === points.length - 1 ? 'end' : 'middle');
    parts.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" fill="#e8a13a" stroke="#14382b" stroke-width="1.5" />');
    parts.push('<text x="' + lx.toFixed(1) + '" y="' + (y - 8).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="700" fill="#14382b">' + label + '</text>');
    parts.push('<text x="' + x.toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="12" fill="#5a6b60">' + escapeXml(p.label) + '</text>');
  });
  parts.push('</svg>');
  return parts.join('');
}

function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
