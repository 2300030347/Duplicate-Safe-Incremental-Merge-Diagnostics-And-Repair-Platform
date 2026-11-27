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

type IncrementFlowChartProps = {
  incomingRecords: number;
  newRecords: number;
  changedRecords: number;
  recordsAvoided: number;
};

const IncrementFlowChart: React.FC<IncrementFlowChartProps> = ({
  incomingRecords,
  newRecords,
  changedRecords,
  recordsAvoided,
}) => {
  const data = {
    labels: ["Incoming Rows", "New IDs", "Changed IDs", "Unchanged IDs Avoided"],
    datasets: [
      {
        label: "",
        data: [incomingRecords, newRecords, changedRecords, recordsAvoided],
        backgroundColor: ["#cbd5e1", "#22c55e", "#6366f1", "#dcfce7"],
        borderColor: ["#94a3b8", "#16a34a", "#4f46e5", "#86efac"],
        borderWidth: 2,
        borderRadius: 8,
        barThickness: 55,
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
        grid: { display: false },
        ticks: { display: false },
      },
      y: {
        grid: { display: false },
        ticks: {
          font: { weight: 700 },
        },
      },
    },
  };

  return <Bar data={data} options={options} />;
};

export default IncrementFlowChart;
