import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title);

type IncrementalChartProps = {
  incomingRecords: number;
  newRecords: number;
  changedRecords: number;
  recordsAvoided: number;
};

const IncrementChart: React.FC<IncrementalChartProps> = ({
  incomingRecords,
  newRecords,
  changedRecords,
  recordsAvoided,
}) => {
  const data = {
    labels: ["Incoming Rows", "New ASINs", "Changed ASINs", "Unchanged ASINs Avoided"],
    datasets: [
      {
        label: "Records",
        data: [incomingRecords, newRecords, changedRecords, recordsAvoided],
        backgroundColor: ["#e0e7ff", "#22c55e", "#6366f1", "#94a3b8"],
        borderColor: ["#c7d2fe", "#16a34a", "#4f46e5", "#64748b"],
        borderWidth: 1,
        borderRadius: 6,
        barThickness: 50,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
        label: (ctx: any) => `${ctx.parsed.y.toLocaleString()} records`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: any) => {
            if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
            return value.toLocaleString();
          },
        },
        grid: { color: "#f1f5f9" },
      },
      x: { grid: { display: false } },
    },
  };

  return <Bar data={data} options={options} />;
};

export default IncrementChart;
