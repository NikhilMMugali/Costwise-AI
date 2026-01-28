"use client";

import { useEffect, useState } from "react";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ResultData {
  efficiency: number;
  waste_percent: number;
  energy_per_unit: number;
  ai_insights: string;
  predicted_cost: number | string;
}

interface HistoryItem {
  id: number;
  timestamp: string;
  raw_material: number;
  output: number;
  electricity: number;
  waste: number;
  cost: number;
}

export default function Dashboard() {
  const [result, setResult] = useState<ResultData | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedResult = localStorage.getItem("costwise_result");
    if (storedResult) {
      try {
        setResult(JSON.parse(storedResult));
      } catch (e) {
        console.error("Failed to parse stored result", e);
      }
    }

    fetch("http://localhost:8000/history")
      .then((res) => res.json())
      .then((data) => {
        setHistory(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch history", err);
        setLoading(false);
      });
  }, []);

  const formatNumber = (num: number | string): string => {
    if (typeof num === "string") {
      return num;
    }
    return num.toLocaleString("en-IN");
  };

  const formatCurrency = (value: number | string): string => {
    if (typeof value === "string") {
      return value;
    }
    return `₹${value.toLocaleString("en-IN")}`;
  };

  const formatPercent = (value: number): string => {
    return `${value.toFixed(2)}%`;
  };

  const formatDecimal = (value: number): string => {
    return value.toFixed(2);
  };

  const getAdvisorSummary = (result: ResultData): string => {
    const issues = [];
    
    if (result.efficiency < 80) {
      issues.push("low efficiency");
    }
    if (result.waste_percent > 10) {
      issues.push("waste reduction");
    }
    if (result.energy_per_unit > 5) {
      issues.push("energy efficiency");
    }

    if (issues.length > 0) {
      if (issues.includes("low efficiency")) {
        return "Your production efficiency is below optimal levels. Consider reviewing your manufacturing processes and identifying bottlenecks that may be reducing output. Implementing lean manufacturing principles could help improve your efficiency metrics.";
      }
      if (issues.includes("waste reduction")) {
        return "Waste percentage is higher than recommended. Focus on optimizing material usage and reducing scrap generation. Consider implementing quality control measures and process improvements to minimize waste and improve overall profitability.";
      }
      if (issues.includes("energy efficiency")) {
        return "Energy consumption per unit is elevated. Review your equipment efficiency and consider upgrading to more energy-efficient machinery. Optimizing production schedules and reducing idle time can also help lower energy costs significantly.";
      }
    }

    return "Your production metrics are performing well across efficiency, waste management, and energy consumption. Continue monitoring these key indicators to maintain optimal performance and identify opportunities for further improvement.";
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <p className="text-lg text-zinc-600 dark:text-zinc-400">Loading...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="text-center">
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-4">
            No analysis data found
          </p>
          <a
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Go back to analysis
          </a>
        </div>
      </div>
    );
  }

  const efficiencyData = {
    labels: history.map((_, i) => `Record ${i + 1}`),
    datasets: [
      {
        label: "Efficiency",
        data: history.map((h) => ((h.output / h.raw_material) * 100).toFixed(2)),
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        tension: 0.4,
      },
    ],
  };

  const costData = {
    labels: history.map((_, i) => `Record ${i + 1}`),
    datasets: [
      {
        label: "Cost",
        data: history.map((h) => h.cost),
        backgroundColor: "rgba(34, 197, 94, 0.6)",
        borderColor: "rgb(34, 197, 94)",
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50 mb-8">
          Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Efficiency
            </h3>
            <p className="text-2xl font-semibold text-black dark:text-zinc-50">
              {formatPercent(result.efficiency)}
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Waste Percentage
            </h3>
            <p className="text-2xl font-semibold text-black dark:text-zinc-50">
              {formatPercent(result.waste_percent)}
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Energy per Unit
            </h3>
            <p className="text-2xl font-semibold text-black dark:text-zinc-50">
              {formatDecimal(result.energy_per_unit)} kWh
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Predicted Cost
            </h3>
            <p className="text-2xl font-semibold text-black dark:text-zinc-50">
              {formatCurrency(result.predicted_cost)}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6 mb-8">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
            AI Advisor Summary
          </h2>
          <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {getAdvisorSummary(result)}
          </p>
        </div>

        {result.ai_insights && (
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6 mb-8">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              AI Insights
            </h2>
            <p className="text-zinc-700 dark:text-zinc-300">{result.ai_insights}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Efficiency Trend
            </h2>
            {history.length > 0 ? (
              <Line data={efficiencyData} />
            ) : (
              <p className="text-zinc-600 dark:text-zinc-400">No history data available</p>
            )}
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Cost History
            </h2>
            {history.length > 0 ? (
              <Bar data={costData} />
            ) : (
              <p className="text-zinc-600 dark:text-zinc-400">No history data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
