import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type DataQualityChartProps = {
  valid: number;
  invalid: number;
  duplicates: number;
  similar: number;
  repaired: number;
  quarantined: number;
};

const DataQualityChart: React.FC<DataQualityChartProps> = ({
  valid,
  invalid,
  duplicates,
  similar,
  repaired,
  quarantined,
}) => {
  const data = {
    labels: ["Valid", "Invalid", "Duplicates", "Similar", "Repaired", "Quarantined"],
    datasets: [
      {
        label: "Record Count",
        data: [valid, invalid, duplicates, similar, repaired, quarantined],
        backgroundColor: [
          "#4ade80",
          "#ef4444",
          "#f59e0b",
          "#6366f1",
          "#22c55e",
          "#f97316",
        ],
        borderColor: [
          "#22c55e",
          "#dc2626",
          "#d97706",
          "#4f46e5",
          "#16a34a",
          "#c2410c",
        ],
        borderWidth: 1,
        borderRadius: 6,
        barThickness: 45,
      },
    ],
  };

  const options = {
    indexAxis: "y" as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.parsed.x.toLocaleString()} records`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { display: false },
        ticks: {
          callback: (value: any) => {
            if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
            return value.toLocaleString();
          },
        },
      },
      y: { grid: { display: false } },
    },
  };

  return <Bar data={data} options={options} />;
};

export default DataQualityChart;
