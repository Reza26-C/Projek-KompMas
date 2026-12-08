import React from 'react';

/**
 * Simple responsive column bar chart supporting 1 or 2 series per category.
 */
export function SimpleBarChart({
  data = [],
  series = [{ key: 'value', label: 'Nilai', color: '#0F2C59' }],
  formatValue = (v) => String(v),
  emptyText = 'Belum ada data untuk ditampilkan.',
}) {
  if (!data || data.length === 0) {
    return <div className="empty-state">{emptyText}</div>;
  }

  let maxVal = 0;
  for (const item of data) {
    for (const s of series) {
      const v = Number(item[s.key]) || 0;
      if (v > maxVal) maxVal = v;
    }
  }
  const safeMax = maxVal > 0 ? maxVal : 1;

  return (
    <div className="chart-container">
      <div className="chart-bars-row">
        {data.map((item) => (
          <div className="chart-col" key={item.label}>
            <div className="chart-col-bars">
              {series.map((s) => {
                const val = Number(item[s.key]) || 0;
                const heightPx = val === 0 ? 4 : Math.max(10, Math.round((val / safeMax) * 130));
                return (
                  <div
                    key={s.key}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}
                  >
                    <span className="chart-col-val">{formatValue(val)}</span>
                    <div
                      className="chart-bar"
                      title={`${item.label} (${s.label}): ${formatValue(val)}`}
                      style={{ height: `${heightPx}px`, backgroundColor: s.color }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="chart-col-label">{item.label}</div>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        {series.map((s) => (
          <span key={s.key}>
            <span className="legend-dot" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
