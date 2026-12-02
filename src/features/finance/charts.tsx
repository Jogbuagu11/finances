import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { dollars } from "./model";
export const chartColors = [
  "var(--positive)",
  "var(--purple)",
  "var(--mint)",
  "var(--amber)",
  "var(--destructive)",
];
function Tip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number | string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((p, i) => (
        <p key={i}>
          {p.name}: {dollars(Number(p.value))}
        </p>
      ))}
    </div>
  );
}
export function FlowChart({
  rows,
}: {
  rows: { month: string; income: number; out: number; cash: number }[];
}) {
  return (
    <div className="chart-scroll">
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 12, right: 5, left: -21, bottom: 0 }}>
            <defs>
              <linearGradient id="income-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--positive)" stopOpacity={0.16} />
                <stop offset="100%" stopColor="var(--positive)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 5" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={12} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${Number(v) / 1000}k`}
            />
            <Tooltip content={<Tip />} />
            <Area
              type="monotone"
              dataKey="income"
              name="Money in"
              stroke="var(--positive)"
              fill="url(#income-fill)"
              strokeWidth={2.5}
            />
            <Area
              type="monotone"
              dataKey="out"
              name="Money out"
              stroke="var(--purple)"
              fill="transparent"
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
export function BalanceChart({
  rows,
  debts,
}: {
  rows: Record<string, number | string>[];
  debts: { id: string; name: string }[];
}) {
  return (
    <div className="chart-scroll">
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 5" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${Number(v) / 1000}k`}
            />
            <Tooltip content={<Tip />} />
            {debts.map((d, i) => (
              <Bar
                key={d.id}
                dataKey={d.id}
                name={d.name}
                stackId="debt"
                fill={chartColors[i % chartColors.length] ?? chartColors[0]}
                maxBarSize={22}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
export function IncomeChart({ rows }: { rows: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={rows}
          dataKey="value"
          innerRadius={47}
          outerRadius={62}
          paddingAngle={4}
          stroke="var(--card)"
          strokeWidth={2}
          startAngle={90}
          endAngle={-270}
        >
          {rows.map((r, i) => (
            <Cell key={r.name} fill={chartColors[i % chartColors.length] ?? "var(--primary)"} />
          ))}
        </Pie>
        <Tooltip content={<Tip />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
export function BusinessChart({
  rows,
}: {
  rows: { month: string; revenue: number; after: number }[];
}) {
  return (
    <div className="chart-scroll">
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ left: -18, top: 10, right: 5 }}>
            <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 5" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis
              tickFormatter={(v) => `$${Number(v) / 1000}k`}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<Tip />} />
            <Bar
              dataKey="revenue"
              name="Revenue"
              fill="var(--purple)"
              radius={[3, 3, 0, 0]}
              maxBarSize={16}
            />
            <Bar
              dataKey="after"
              name="Net after debt"
              fill="var(--positive)"
              radius={[3, 3, 0, 0]}
              maxBarSize={16}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
export function PlanVsActualChart({
  rows,
  metric,
}: {
  rows: { month: string; planA: number; planB: number; actual: number | null }[];
  metric: string;
}) {
  return (
    <div className="chart-scroll">
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ left: -18, top: 10, right: 5 }}>
            <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 5" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis
              tickFormatter={(v) => `$${Number(v) / 1000}k`}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<Tip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="planA"
              name="$500/day plan"
              stroke="var(--purple)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="planB"
              name="$1,000/day plan"
              stroke="var(--amber)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="actual"
              name={`Actual ${metric}`}
              stroke="var(--positive)"
              strokeWidth={3}
              dot={{ r: 4, fill: "var(--positive)" }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
