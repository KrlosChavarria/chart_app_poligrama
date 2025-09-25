"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

const Chart = dynamic(() => import("react-google-charts").then(m => m.Chart), { ssr: false });

export default function ChartHorizontalBar({ items }) {
  const data = useMemo(() => {
    const rows = [["Problema", "% Municipal"]];
    for (const it of items) {
      rows.push([String(it.problema || "").trim(), Number(it.municipal || 0)]);
    }
    return rows;
  }, [items]);

  const options = {
    backgroundColor: "#000000",
    legend: { position: "none" },
    chartArea: { width: "70%", top: 20, bottom: 40 },
    hAxis: {
      minValue: 0,
      viewWindow: { min: 0, max: 1 },
      format: "percent",
      textStyle: { color: "#ccc" }
    },
    vAxis: { textStyle: { color: "#ccc" } },
    bars: "horizontal"
  };

  return (
    <div style={{ width: "100%", height: 420 }}>
      <Chart
        chartType="BarChart"
        width="100%"
        height="100%"
        data={data}
        options={options}
        loader={<div style={{ color: "#fff" }}>Cargando…</div>}
      />
    </div>
  );
}
