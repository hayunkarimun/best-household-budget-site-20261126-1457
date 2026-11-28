// BudgetNest charts (charts.js) — small hand-rolled canvas charts, no library.
// A donut shows where the money went; horizontal bars compare each category's
// plan against what was actually spent. Both read plain arrays, so the views
// can pass them whatever the household has entered.

/** Draw a donut of {label, value, color} slices into a canvas. */
export function drawDonut(canvas, slices) {
  const ctx = canvas.getContext('2d');
  const size = 320;
  canvas.width = size;
  canvas.height = size;
  const cx = size / 2;
  const cy = size / 2;
  const outer = 140;
  const inner = 88;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = -Math.PI / 2;
  ctx.clearRect(0, 0, size, size);
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22302b';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 4);
  ctx.fillStyle = '#5f6f68';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 18);
}

/** Draw planned-vs-actual bars: rows of {label, planned, actual, color}. */
export function drawPlanBars(canvas, rows) {
  const ctx = canvas.getContext('2d');
  const rowH = 34;
  const labelW = 118;
  const valueW = 138;
  const width = 640;
  const height = rows.length * rowH + 14;
  canvas.width = width;
  canvas.height = height;
  const max = Math.max(...rows.map((r) => Math.max(r.planned, r.actual)), 1);
  const barW = width - labelW - valueW;
  ctx.clearRect(0, 0, width, height);
  ctx.font = '600 13px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const y = 14 + i * rowH;
    ctx.fillStyle = '#22302b';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 0, y + 11);
    const planW = (row.planned / max) * barW;
    const actW = (row.actual / max) * barW;
    ctx.fillStyle = '#e8dfc9';
    ctx.fillRect(labelW, y, planW, 9);
    ctx.fillStyle = row.actual > row.planned ? '#e07a5f' : row.color;
    ctx.fillRect(labelW, y + 12, actW, 9);
    ctx.fillStyle = '#5f6f68';
    ctx.textAlign = 'right';
    ctx.fillText('$' + Math.round(row.actual) + ' / $' + Math.round(row.planned), width, y + 11);
  });
  ctx.fillStyle = '#5f6f68';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Light bar = planned · Solid bar = actually spent (red when over plan)', 0, height - 2);
}
