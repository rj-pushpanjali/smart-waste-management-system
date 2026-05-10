import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  LabelList,
} from "recharts";

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

// Derive insights from raw trend data
const getInsights = (rawTrend) => {
  if (!rawTrend || rawTrend.length === 0) return [];

  // Latest fill per bin
  const latest = {};
  rawTrend.forEach((d) => {
    latest[d.bin_name] = d.fill;
  });

  const insights = [];
  const entries = Object.entries(latest);

  // Fastest filling — highest fill value
  const fastest = entries.reduce((a, b) => (b[1] > a[1] ? b : a), entries[0]);
  if (fastest) {
    insights.push(`${fastest[0]} is filling the fastest and will reach full soon.`);
  }

  // Safest — lowest fill value
  const safest = entries.reduce((a, b) => (b[1] < a[1] ? b : a), entries[0]);
  if (safest && safest[0] !== fastest[0]) {
    insights.push(`${safest[0]} is filling slowly and is in a safe zone.`);
  }

  // High risk bins above 80%
  const highRisk = entries.filter(([, fill]) => fill >= 80);
  if (highRisk.length > 0) {
    insights.push(`Focus on bins above 80% (Red zone): ${highRisk.map(([n]) => n).join(", ")}.`);
  } else {
    insights.push("No bins in critical zone. System is healthy.");
  }

  return insights;
};

const BinChart = ({ data, binNames, activeLines, selectedBin, onBinChange, rawTrend }) => {
  const insights = getInsights(rawTrend);

  return (
    <div className="chart-card">

      {/* Header row */}
      <div className="chart-header">
        <div>
          <h3>Bin Fill Trend</h3>
          <p className="chart-subtitle">Real-time fill level (%) of bins over time</p>
        </div>

        {/* Bin filter dropdown */}
        <select
          className="chart-filter"
          value={selectedBin}
          onChange={(e) => onBinChange(e.target.value)}
        >
          <option value="all">All Bins (Top 5)</option>
          {binNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Chart */}
      {data.length === 0 ? (
        <div className="chart-empty">
          No data yet — update bin statuses to see the trend
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />

            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              interval="preserveStartEnd"
              label={{ value: "Time", position: "insideBottom", offset: -2, fontSize: 12, fill: "#94a3b8" }}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: "#94a3b8" }}
              unit="%"
              label={{ value: "Fill Level (%)", angle: -90, position: "insideLeft", fontSize: 12, fill: "#94a3b8" }}
            />

            <Tooltip
              formatter={(value, name) => [`${value}%`, name]}
              contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid #e2e8f0" }}
            />

            <Legend
              wrapperStyle={{ fontSize: 13, paddingTop: 12 }}
            />

            {/* One line per active bin */}
            {activeLines.map((binName, index) => (
              <Line
                key={binName}
                type="monotone"
                dataKey={binName}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2.5}
                dot={{ r: 4, fill: COLORS[index % COLORS.length] }}
                activeDot={{ r: 6 }}
                connectNulls
              >
                <LabelList
                  dataKey={binName}
                  position="top"
                  formatter={(v) => (v !== undefined ? `${v}%` : "")}
                  style={{ fontSize: 10, fill: COLORS[index % COLORS.length], fontWeight: 600 }}
                />
              </Line>
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}

      {/* Info cards row — How to Read / Status Guide / Insights */}
      <div className="chart-info-row">

        <div className="chart-info-card">
          <p className="info-title">ℹ️ How to Read</p>
          <ul>
            <li>Y-axis represents fill level (%)</li>
            <li>X-axis represents time (HH:MM)</li>
            <li>Each line represents one bin</li>
            <li>Higher the line, more the fill level</li>
          </ul>
        </div>

        <div className="chart-info-card status-guide">
          <p className="info-title">Status Guide</p>
          <div className="status-row">
            <span className="status-dot" style={{ background: "#22c55e" }}></span>
            <span>0% - 40%</span>
            <span className="status-label">: Empty</span>
          </div>
          <div className="status-row">
            <span className="status-dot" style={{ background: "#f59e0b" }}></span>
            <span>40% - 80%</span>
            <span className="status-label">: Half</span>
          </div>
          <div className="status-row">
            <span className="status-dot" style={{ background: "#ef4444" }}></span>
            <span>80% - 100%</span>
            <span className="status-label">: Full</span>
          </div>
        </div>

        <div className="chart-info-card">
          <p className="info-title">📈 Insights</p>
          <ul>
            {insights.length === 0 ? (
              <li>Update bin statuses to generate insights</li>
            ) : (
              insights.map((insight, i) => <li key={i}>{insight}</li>)
            )}
          </ul>
        </div>

      </div>
    </div>
  );
};

export default BinChart;