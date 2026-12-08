import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const STATUS_COLORS = {
  imported: "#10b981",
  failed: "#e11d48",
  fetched: "#f59e0b",
  ready: "#f59e0b",
  pending: "#71717a",
  skipped: "#52525b",
};

const AXIS = { fontSize: 10, fill: "#a1a1aa" };

function Panel({ title, children, empty }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
      <div className="mt-3 h-[180px]">
        {empty ? (
          <p className="flex h-full items-center justify-center text-[11px] text-muted-foreground">No data in this range yet.</p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export function ImportCharts({ charts }) {
  const daily = (charts.daily || []).map((row) => ({
    date: String(row.date || "").slice(5),
    count: row.count,
  }));

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Panel title="Imports over time" empty={daily.length === 0}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="date" tick={AXIS} stroke="hsl(var(--border))" />
            <YAxis tick={AXIS} stroke="hsl(var(--border))" allowDecimals={false} width={28} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 11, borderRadius: 10 }}
            />
            <Line type="monotone" dataKey="count" stroke="#e11d48" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Status breakdown" empty={(charts.byStatus || []).length === 0}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={charts.byStatus} dataKey="count" nameKey="name" innerRadius={40} outerRadius={68} paddingAngle={2}>
              {(charts.byStatus || []).map((row) => (
                <Cell key={row.name} fill={STATUS_COLORS[row.name] || "#71717a"} stroke="transparent" />
              ))}
            </Pie>
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 11, borderRadius: 10 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Products by source store" empty={(charts.byStore || []).length === 0}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={charts.byStore}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="name" tick={AXIS} stroke="hsl(var(--border))" interval={0} height={38} />
            <YAxis tick={AXIS} stroke="hsl(var(--border))" allowDecimals={false} width={28} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 11, borderRadius: 10 }}
            />
            <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Jobs by import method" empty={(charts.byMethod || []).length === 0}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={charts.byMethod} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis type="number" tick={AXIS} stroke="hsl(var(--border))" allowDecimals={false} />
            <YAxis type="category" dataKey="name" tick={AXIS} stroke="hsl(var(--border))" width={64} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 11, borderRadius: 10 }}
            />
            <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}