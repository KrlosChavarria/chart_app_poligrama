"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef } from "react";
import { ChartConfig } from "../lib/chartConfig";

const Chart = dynamic(() => import("react-google-charts").then(m => m.Chart), { ssr: false });

export default function ChartDonut({ items, title }) {
  const wrapRef = useRef(null);

  // datos -> [["Problema","%"]] (valores en 0..1 o 0..100, da igual; ocultamos labels del pie)
  const data = useMemo(() => {
    const rows = [["Problema", "% Municipal"]];
    for (const it of items || []) {
      rows.push([String(it.problema || "").trim(), Number(it.municipal || 0)]);
    }
    return rows;
  }, [items]);

  // paleta (primeros 3 = primary/danger/neutral para emular tu legendData)
  const palette = useMemo(() => ([
    ChartConfig.colors.primary,
    ChartConfig.colors.danger,
    ChartConfig.colors.neutral,
    '#118ab2', '#ffd166', '#06d6a0', '#8338ec', '#ff9f1c'
  ]), []);

  const options = {
    backgroundColor: ChartConfig.colors.black,
    legend: 'none',                    // leyenda custom, no la de Google
    pieHole: 0.6,                      // donut grande
    pieSliceText: 'none',              // sin texto dentro
    pieSliceBorderColor: 'transparent',
    colors: palette,
    chartArea: ChartConfig.baseOptions.chartArea,
    tooltip: { textStyle: { color: '#000' } }
  };

  const chartEvents = [
    {
      eventName: 'ready',
      callback: ({ chartWrapper }) => {
        const container = wrapRef.current?.querySelector('div');
        const svg = container?.querySelector('svg');
        if (!svg) return;

        // limpia anteriores
        svg.querySelectorAll('[data-custom]').forEach(n => n.remove());

        // Título arriba, subrayado (como tu donut.js)
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('x', '0');
        t.setAttribute('y', '55');
        t.setAttribute('fill', ChartConfig.colors.white);
        t.setAttribute('font-size', String(ChartConfig.typography.title.fontSize));
        t.setAttribute('font-family', ChartConfig.typography.fontFamily);
        t.setAttribute('data-custom', 'title');
        t.textContent = title || 'En su opinión, ¿el municipio de Cadereyta va en la dirección correcta o incorrecta?';
        svg.appendChild(t);

        const bbox = t.getBBox();
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', String(bbox.x - 200));
        line.setAttribute('y1', String(bbox.y + bbox.height + 10));
        line.setAttribute('x2', String(bbox.x + bbox.width + 1000));
        line.setAttribute('y2', String(bbox.y + bbox.height + 10));
        line.setAttribute('stroke', ChartConfig.colors.white);
        line.setAttribute('stroke-width', '3');
        line.setAttribute('data-custom', 'underline');
        svg.appendChild(line);
      }
    }
  ];

  // leyenda custom (2 columnas) con % en texto
  const legend = useMemo(() => {
    const res = [];
    for (let i = 1; i < data.length; i++) {
      const [label, v] = data[i];
      const pct = (Number(v) <= 1 ? Number(v) * 100 : Number(v));
      res.push({ label, pct: pct.toFixed(1) + '%', color: palette[(i - 1) % palette.length] });
    }
    return res;
  }, [data, palette]);

  return (
    <div className="card">
      <div className="chartWrap" ref={wrapRef}>
        <Chart
          chartType="PieChart"
          width="100%"
          height="100%"
          data={data}
          options={options}
          chartEvents={chartEvents}
          loader={<div style={{ color: "#fff" }}>Cargando…</div>}
        />
      </div>

      <div className="legend">
        <div className="legendGrid">
          {legend.map((l, i) => (
            <div className="legendItem" key={i}>
              <span className="swatch" style={{ background: l.color }} />
              <span className="label">{l.label}</span>
              <span className="value">{l.pct}</span>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .card {
          background: #0a0a0a;
          border: 1px solid #222;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.4);
        }
        .chartWrap {
          position: relative;
          width: 100%;
          height: 520px;
          background: ${ChartConfig.colors.black};
          border-radius: 12px;
          margin: 0 auto;             /* centrado horizontal */
        }
        .legend { margin-top: 18px; }
        .legendGrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(220px, 1fr));
          gap: 8px 16px;
        }
        .legendItem {
          display: flex; align-items: center; gap: 10px;
        }
        .swatch {
          width: 12px; height: 12px; border-radius: 3px;
          border: 1px solid rgba(255,255,255,.25);
        }
        .label { color: #fff; font-size: 14px; line-height: 1.2; }
        .value { margin-left: auto; color: #ccc; font-size: 13px; }
        @media (max-width: 720px) {
          .chartWrap { height: 420px; }
          .legendGrid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}