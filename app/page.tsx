"use client";

import { useState, useEffect } from "react";

interface AnalysisResult {
  efficiency: number;
  waste_percent: number;
  energy_per_unit: number;
  ai_insights: string[];
  predicted_cost: number;
}

interface HistoryEntry {
  id: number;
  raw_material: number;
  output: number;
  electricity: number;
  waste: number;
  cost: number;
  efficiency: number;
  waste_percent: number;
  energy_per_unit: number;
  predicted_cost: number;
  created_at: string;
}

export default function Home() {
  const [date, setDate] = useState("");
  const [raw, setRaw] = useState("100");
  const [out, setOut] = useState("90");
  const [waste, setWaste] = useState("10");
  const [energy, setEnergy] = useState("120");
  const [cost, setCost] = useState("15000");
  const [analyzing, setAnalyzing] = useState(false);
  const [statusPill, setStatusPill] = useState("Ready");
  const [statusColor, setStatusColor] = useState("good");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("http://localhost:8000/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
        if (data.length > 0) {
          const latest = data[0];
          setAnalysis({
            efficiency: latest.efficiency,
            waste_percent: latest.waste_percent,
            energy_per_unit: latest.energy_per_unit,
            ai_insights: ["Loaded from database"],
            predicted_cost: latest.predicted_cost,
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setStatusPill("Analyzing…");
    setStatusColor("warn");

    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_material: parseFloat(raw),
          output: parseFloat(out),
          waste: parseFloat(waste),
          electricity: parseFloat(energy),
          cost: parseFloat(cost),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAnalysis(data);
        setStatusPill("Analyzed");
        setStatusColor("good");
        fetchHistory();
      } else {
        setStatusPill("Error");
        setStatusColor("bad");
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      setStatusPill("Error");
      setStatusColor("bad");
    }

    setAnalyzing(false);
  };

  const seedDemo = async () => {
    const demoEntries = [
      { date: -6, raw: 100, out: 92, waste: 6, energy: 105, cost: 14500 },
      { date: -5, raw: 100, out: 90, waste: 8, energy: 112, cost: 14800 },
      { date: -4, raw: 100, out: 89, waste: 9, energy: 120, cost: 15000 },
      { date: -3, raw: 100, out: 88, waste: 10, energy: 126, cost: 15400 },
      { date: -2, raw: 100, out: 90, waste: 8, energy: 118, cost: 15600 },
      { date: -1, raw: 100, out: 87, waste: 12, energy: 132, cost: 16000 },
      { date: 0, raw: 100, out: 90, waste: 10, energy: 120, cost: 15000 },
    ];

    for (const entry of demoEntries) {
      await analyzeData({
        raw_material: entry.raw,
        output: entry.out,
        waste: entry.waste,
        electricity: entry.energy,
        cost: entry.cost,
      });
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  const analyzeData = async (data: any) => {
    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const result = await res.json();
        setAnalysis(result);
        fetchHistory();
      }
    } catch (error) {
      console.error("Failed to analyze:", error);
    }
  };

  const metrics = (e: HistoryEntry) => {
    const rawVal = Math.max(0.0001, e.raw_material);
    const outputVal = Math.max(0.0001, e.output);
    const eff = (outputVal / rawVal) * 100;
    const wasteP = (e.waste / rawVal) * 100;
    const epu = e.electricity / outputVal;
    const cpu = e.cost / outputVal;
    return { eff: +eff.toFixed(1), wasteP: +wasteP.toFixed(1), epu: +epu.toFixed(2), cpu: +cpu.toFixed(2) };
  };

  const last7 = history.slice(0, 7).reverse();
  const maxWaste = last7.length > 0 ? Math.max(...last7.map((e) => metrics(e).wasteP)) : 100;
  const maxCost = last7.length > 0 ? Math.max(...last7.map((e) => e.cost)) : 16000;
  const minCost = last7.length > 0 ? Math.min(...last7.map((e) => e.cost)) : 14500;

  return (
    <div style={{ background: "linear-gradient(120deg, #070b14, #0b1220 55%, #071022)" }} className="min-h-screen">
      <style>{`
        :root {
          --bg: #0b1220;
          --card: #111b33;
          --muted: #9fb0d0;
          --text: #eaf0ff;
          --accent: #6ee7ff;
          --good: #4ade80;
          --warn: #fbbf24;
          --bad: #fb7185;
        }
        * {
          box-sizing: border-box;
          font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial;
        }
        body {
          margin: 0;
          color: var(--text);
        }
        header {
          padding: 20px 18px;
          max-width: 1100px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .brand {
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .logo {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: radial-gradient(circle at 30% 30%, var(--accent), #3b82f6);
          box-shadow: 0 0 22px rgba(110, 231, 255, 0.25);
        }
        .tag {
          color: var(--muted);
          font-size: 13px;
        }
        main {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 18px 28px;
          display: grid;
          grid-template-columns: 380px 1fr;
          gap: 16px;
        }
        .card {
          background: rgba(17, 27, 51, 0.85);
          border: 1px solid rgba(159, 176, 208, 0.15);
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
          backdrop-filter: blur(6px);
        }
        h2 {
          margin: 0 0 12px;
          font-size: 16px;
        }
        label {
          display: block;
          color: var(--muted);
          font-size: 12px;
          margin: 10px 0 6px;
        }
        input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid rgba(159, 176, 208, 0.18);
          background: #0a1226;
          color: var(--text);
          outline: none;
        }
        input:focus {
          border-color: rgba(110, 231, 255, 0.55);
          box-shadow: 0 0 0 3px rgba(110, 231, 255, 0.12);
        }
        .row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        button {
          width: 100%;
          margin-top: 12px;
          padding: 11px 12px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(90deg, #22d3ee, #3b82f6);
          color: #001428;
          font-weight: 800;
          cursor: pointer;
        }
        button:active {
          transform: translateY(1px);
        }
        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .subbtn {
          margin-top: 10px;
          background: transparent;
          color: var(--text);
          border: 1px solid rgba(159, 176, 208, 0.18);
          font-weight: 700;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }
        .kpi {
          padding: 14px;
          border-radius: 16px;
          background: rgba(10, 18, 38, 0.75);
          border: 1px solid rgba(159, 176, 208, 0.12);
        }
        .kpi .name {
          color: var(--muted);
          font-size: 12px;
        }
        .kpi .val {
          font-size: 22px;
          font-weight: 900;
          margin-top: 6px;
        }
        .pill {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 800;
        }
        .pill.good {
          background: rgba(74, 222, 128, 0.18);
          color: var(--good);
          border: 1px solid rgba(74, 222, 128, 0.25);
        }
        .pill.warn {
          background: rgba(251, 191, 36, 0.18);
          color: var(--warn);
          border: 1px solid rgba(251, 191, 36, 0.25);
        }
        .pill.bad {
          background: rgba(251, 113, 133, 0.18);
          color: var(--bad);
          border: 1px solid rgba(251, 113, 133, 0.25);
        }
        .split {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 12px;
        }
        .insights {
          margin: 10px 0 0;
          padding-left: 18px;
          color: var(--text);
          list-style: none;
        }
        .insights li {
          margin: 7px 0;
          color: rgba(234, 240, 255, 0.92);
        }
        .muted {
          color: var(--muted);
          font-size: 12px;
        }
        .chartWrap {
          background: rgba(10, 18, 38, 0.55);
          border: 1px solid rgba(159, 176, 208, 0.12);
          border-radius: 16px;
          padding: 14px;
        }
        .chartTitle {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }
        .bars {
          display: flex;
          gap: 10px;
          align-items: flex-end;
          height: 150px;
          padding: 10px;
          border-radius: 14px;
          background: rgba(17, 27, 51, 0.5);
        }
        .bar {
          flex: 1;
          border-radius: 12px 12px 8px 8px;
          background: linear-gradient(180deg, #22d3ee, #3b82f6);
          min-height: 8px;
          position: relative;
        }
        .bar span {
          position: absolute;
          bottom: -22px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 11px;
          color: var(--muted);
          white-space: nowrap;
        }
        .bar b {
          position: absolute;
          top: -22px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 11px;
          color: rgba(234, 240, 255, 0.9);
        }
        .lineBox {
          height: 180px;
          padding: 10px;
          border-radius: 14px;
          background: rgba(17, 27, 51, 0.5);
          position: relative;
          overflow: hidden;
        }
        .lineSvg {
          width: 100%;
          height: 100%;
        }
        .hint {
          margin-top: 10px;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.35;
        }
        @media (max-width: 980px) {
          main {
            grid-template-columns: 1fr;
          }
          .grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>

      <header>
        <div className="brand">
          <div className="logo"></div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>
              CostWise AI <span className="tag">— MSME Cost & Waste Analyzer</span>
            </div>
            <div className="tag">Live Backend • Database Connected • Production Ready</div>
          </div>
        </div>
        <div className={`pill ${statusColor}`}>{statusPill}</div>
      </header>

      <main>
        {/* LEFT: Input */}
        <section className="card">
          <h2>Input Form</h2>
          <div className="muted">Enter production batch/day data. Click <b>Analyze with AI</b>.</div>

          <label>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

          <div className="row">
            <div>
              <label>Raw material (kg)</label>
              <input type="number" min="0" step="0.01" value={raw} onChange={(e) => setRaw(e.target.value)} />
            </div>
            <div>
              <label>Output (units)</label>
              <input type="number" min="0" step="0.01" value={out} onChange={(e) => setOut(e.target.value)} />
            </div>
          </div>

          <div className="row">
            <div>
              <label>Waste (kg)</label>
              <input type="number" min="0" step="0.01" value={waste} onChange={(e) => setWaste(e.target.value)} />
            </div>
            <div>
              <label>Electricity (kWh)</label>
              <input type="number" min="0" step="0.01" value={energy} onChange={(e) => setEnergy(e.target.value)} />
            </div>
          </div>

          <label>Total cost (₹)</label>
          <input type="number" min="0" step="1" value={cost} onChange={(e) => setCost(e.target.value)} />

          <button onClick={handleAnalyze} disabled={analyzing}>
            {analyzing ? "Analyzing..." : "Analyze with AI"}
          </button>
          <button className="subbtn" onClick={seedDemo}>
            Load 7-day demo data
          </button>

          <div className="hint">
            <b>How to present:</b> "MSME owner inputs daily data → CostWise AI calculates KPIs, detects cost leakage rules, and shows trends."
          </div>
        </section>

        {/* RIGHT: Dashboard */}
        <section className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 10 }}>
            <div>
              <h2 style={{ marginBottom: 6 }}>Dashboard</h2>
              <div className="muted" id="lastUpdated">
                Last updated: {new Date().toLocaleString()}
              </div>
            </div>
            <div className={`pill ${statusColor}`}>
              {analysis && analysis.ai_insights.length > 0 ? "Insights Ready" : "Ready"}
            </div>
          </div>

          <div className="grid" style={{ marginTop: 12 }}>
            <div className="kpi">
              <div className="name">Efficiency %</div>
              <div className="val">{analysis ? analysis.efficiency.toFixed(1) : "—"}%</div>
            </div>
            <div className="kpi">
              <div className="name">Waste %</div>
              <div className="val">{analysis ? analysis.waste_percent.toFixed(1) : "—"}%</div>
            </div>
            <div className="kpi">
              <div className="name">Energy / unit</div>
              <div className="val">{analysis ? analysis.energy_per_unit.toFixed(2) : "—"}</div>
            </div>
            <div className="kpi">
              <div className="name">Cost / unit (₹)</div>
              <div className="val">₹{analysis ? (analysis.predicted_cost / 100).toFixed(0) : "—"}</div>
            </div>
          </div>

          <div className="split">
            <div className="chartWrap">
              <div className="chartTitle">
                <div>
                  <b>Waste Bar (Last 7)</b>
                </div>
                <div className="muted">%</div>
              </div>
              <div className="bars">
                {last7.map((e, i) => {
                  const w = metrics(e).wasteP;
                  const h = Math.max(2, Math.min(w * 1.2, 150));
                  const dateStr = new Date(e.created_at).toLocaleDateString().slice(5);
                  return (
                    <div key={i} className="bar" style={{ height: h + "px" }}>
                      <b>{w}%</b>
                      <span>{dateStr}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="chartWrap">
              <div className="chartTitle">
                <div>
                  <b>Cost Trend (Last 7)</b>
                </div>
                <div className="muted">₹</div>
              </div>
              <div className="lineBox">
                <svg className="lineSvg" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <polyline
                    fill="none"
                    stroke="url(#grad)"
                    strokeWidth="2"
                    points={last7
                      .map((e, idx) => {
                        const x = (idx / Math.max(1, last7.length - 1)) * 100;
                        const range = maxCost === minCost ? 1 : maxCost - minCost;
                        const y = 100 - ((e.cost - minCost) / range) * 80 - 10;
                        return `${x.toFixed(2)},${y.toFixed(2)}`;
                      })
                      .join(" ")}
                  />
                  <defs>
                    <linearGradient id="grad" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0%" stopColor="#22d3ee"></stop>
                      <stop offset="100%" stopColor="#3b82f6"></stop>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>

          <div className="chartWrap" style={{ marginTop: 12 }}>
            <div className="chartTitle">
              <div>
                <b>AI Cost & Efficiency Insights</b>
              </div>
              <div className="muted" style={{ fontSize: 11 }}>Demo AI (rule-based + historical data)</div>
            </div>
            <ul className="insights">
              {analysis && analysis.ai_insights.length > 0
                ? analysis.ai_insights.map((insight, i) => (
                    <li key={i} style={{ marginBottom: 10, lineHeight: 1.5 }}>
                      {insight}
                    </li>
                  ))
                : [
                    <li key="0" style={{ marginBottom: 8, lineHeight: 1.5 }}>
                      📋 <b>Enter your production data and click "Analyze with AI"</b> to unlock actionable business insights.
                    </li>,
                    <li key="1" style={{ marginBottom: 8, lineHeight: 1.5 }}>
                      The AI will identify cost leakage points and recommend specific actions to improve profitability.
                    </li>,
                    <li key="2" style={{ marginBottom: 8, lineHeight: 1.5 }}>
                      Try the "Load 7-day demo data" button to see AI insights in action.
                    </li>,
                  ]}
            </ul>
            {analysis && analysis.ai_insights.length > 0 && (
              <div style={{ marginTop: 14, padding: 10, background: "rgba(74, 222, 128, 0.1)", borderLeft: "3px solid var(--good)", borderRadius: 8 }}>
                <div style={{ color: "var(--good)", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>💡 Key Takeaway:</div>
                <div style={{ color: "rgba(234, 240, 255, 0.85)", fontSize: 12, lineHeight: 1.4 }}>
                  If corrective actions are applied, the MSME can potentially reduce total operational losses and improve monthly profitability by 10-20%.
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
