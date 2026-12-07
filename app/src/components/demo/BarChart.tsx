"use client";

import { useId, useState } from "react";

/**
 * Single-series column chart. One hue (thread gold, validated against the
 * panel surface), so no legend: the panel title names the series.
 * Thin bars with a 2px gap, 4px rounded data-end anchored on the baseline,
 * recessive grid, hover/focus tooltip, and a table view for screen readers.
 */

type Datum = { key: string; label: string; value: number; detail?: string };

export function BarChart({
  data, format, axis, height = 200, title, tickEvery = 7,
}: { data: Datum[]; format: (n: number) => string; axis?: (n: number) => string; height?: number; title: string; tickEvery?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const id = useId();

  const W = 720, H = height, padL = 52, padB = 24, padT = 8;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = niceStep(max / 3);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const plotW = W - padL, plotH = H - padB - padT;
  const slot = plotW / data.length;
  const bw = Math.max(2, slot - 2);
  const y = (v: number) => padT + plotH - (v / top) * plotH;

  if (table) {
    return (
      <div>
        <button className="b quiet sm" onClick={() => setTable(false)} style={{ marginBottom: 6 }}>Show chart</button>
        <div className="tbl-wrap" style={{ maxHeight: 260, overflow: "auto" }}>
          <table className="tbl"><caption className="sr-only">{title}</caption>
            <thead><tr><th>Day</th><th className="r">{title}</th></tr></thead>
            <tbody>{data.map((d) => <tr key={d.key}><td>{d.label}</td><td className="r tnum">{format(d.value)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    );
  }

  const h = hover !== null ? data[hover] : null;
  return (
    <div style={{ position: "relative" }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id} onMouseLeave={() => setHover(null)}>
        <title id={id}>{`${title}: ${data.length} days, highest ${format(max)}`}</title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#d5c8b5" : "#efe8dc"} strokeWidth={1} />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end">{(axis ?? format)(t)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = padL + i * slot + 1;
          const yy = y(d.value);
          const bh = Math.max(0, padT + plotH - yy);
          const r = Math.min(4, bw / 2, bh);
          return (
            <g key={d.key}>
              {bh > 0 && (
                <path
                  d={`M${x},${padT + plotH} V${yy + r} Q${x},${yy} ${x + r},${yy} H${x + bw - r} Q${x + bw},${yy} ${x + bw},${yy + r} V${padT + plotH} Z`}
                  fill="#a16207" opacity={hover === null || hover === i ? 1 : 0.45}
                />
              )}
              {/* hit target: full column height, bigger than the mark */}
              <rect x={x - 1} y={padT} width={slot} height={plotH} fill="transparent" tabIndex={0}
                aria-label={`${d.label}: ${format(d.value)}${d.detail ? `, ${d.detail}` : ""}`}
                onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} />
              {i % tickEvery === (data.length - 1) % tickEvery && (
                <text x={x + bw / 2} y={H - 6} textAnchor="middle">{d.label}</text>
              )}
            </g>
          );
        })}
      </svg>
      {h && hover !== null && (
        <div className="chart-tip" style={{ left: `${((padL + hover * slot + slot / 2) / W) * 100}%`, top: `${(y(h.value) / H) * 100}%` }}>
          <strong>{format(h.value)}</strong>
          <span>{h.label}{h.detail ? `, ${h.detail}` : ""}</span>
        </div>
      )}
      <button className="b quiet sm" onClick={() => setTable(true)} style={{ marginTop: 4 }}>Show as table</button>
    </div>
  );
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1))));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

/** Axis labels for cents: R0, R5k, R12.5k. */
export const randAxis = (cents: number) => {
  const r = cents / 100;
  return r >= 1000 ? `R${+(r / 1000).toFixed(1)}k` : `R${Math.round(r)}`;
};

/** Horizontal bars for a ranked breakdown, labelled directly (one hue). */
export function RankBars({ rows, format }: { rows: { label: string; value: number; sub?: string }[]; format: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="rank">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${format(r.value)}${r.sub ? `, ${r.sub}` : ""}`}>
          <div className="rank-top"><span>{r.label}</span><span className="tnum">{format(r.value)}</span></div>
          <div className="rank-track"><div className="rank-bar" style={{ width: `${(r.value / max) * 100}%` }} /></div>
          {r.sub && <div className="small muted">{r.sub}</div>}
        </li>
      ))}
    </ul>
  );
}
