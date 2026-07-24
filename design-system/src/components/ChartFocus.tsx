import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import type { BaseSlideProps, ChartSpec, TextItem } from "../types";
import { OverflowError } from "../runtime/OverflowError";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
);

export interface ChartFocusProps extends BaseSlideProps {
  chart: ChartSpec;
  bullets?: TextItem[];
  caption?: string;
}

function token(name: string): string {
  if (typeof document === "undefined") return "currentColor";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "currentColor";
}

export function ChartFocus({
  no,
  eyebrow,
  headline,
  chart,
  bullets = [],
  caption,
  speakerNotes
}: ChartFocusProps) {
  assertTextWidth("ChartFocus", "headline", headline, 80);
  assertCount("ChartFocus", "bullets", bullets.length, 0, 3);
  assertCount("ChartFocus", "chart.series", chart.series.length, 1, 3);
  assertTextList("ChartFocus", "bullets.text", bullets.map((item) => item.text), 60);
  assertTextWidth("ChartFocus", "caption", caption, 100);
  chart.series.forEach((series, index) => {
    if (series.values.length !== chart.x.length) {
      throw new OverflowError({
        component: "ChartFocus",
        field: `chart.series[${index}].values`,
        got: series.values.length,
        min: chart.x.length,
        max: chart.x.length
      });
    }
  });
  if (chart.type === "doughnut") {
    assertCount("ChartFocus", "chart.series", chart.series.length, 1, 1);
  }

  const colors = [
    token("--color-brand"),
    token("--color-chart-2"),
    token("--color-chart-3"),
    token("--color-chart-4"),
    token("--color-chart-5")
  ];
  const data = {
    labels: chart.x,
    datasets: chart.series.map((series, index) => ({
      label: series.name,
      data: series.values,
      borderColor: colors[index % colors.length],
      backgroundColor:
        chart.type === "doughnut" ? colors.slice(0, chart.x.length) : colors[index % colors.length],
      borderWidth: chart.type === "line" ? 3 : 0
    }))
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom" as const },
      tooltip: {
        callbacks: {
          label: (context: { dataset: { label?: string }; formattedValue: string }) =>
            `${context.dataset.label ?? ""}: ${context.formattedValue}${chart.unit ?? ""}`
        }
      }
    }
  };

  return (
    <SlideFrame
      component="ChartFocus"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
    >
      <div className="slide__body chart-focus">
        <div className="chart-focus__canvas" data-chart-count="1">
          {chart.type === "bar" && <Bar data={data} options={options} />}
          {chart.type === "line" && <Line data={data} options={options} />}
          {chart.type === "doughnut" && <Doughnut data={data} options={options} />}
        </div>
        <aside className="chart-focus__aside">
          {bullets.map((item, index) => (
            <p className="source-item" key={index} data-source-ref={item.source_ref}>
              {item.text}
            </p>
          ))}
          {caption && <small className="chart-focus__caption">{caption}</small>}
        </aside>
      </div>
    </SlideFrame>
  );
}
