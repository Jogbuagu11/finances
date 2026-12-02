import { AdaptiveTable } from "./adaptive-table";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Store,
  Plus,
  ArrowDownLeft,
  TrendingUp,
  Wallet,
  Target,
  CalendarCheck,
  SlidersHorizontal,
  Receipt,
  Users,
  ChartNoAxesCombined,
  NotebookPen,
  GitCompareArrows,
  ClipboardList,
  Upload,
  Gauge,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFinance } from "./context";
import { PageHeading, EmptyWorkspace } from "./shell";
import { FinanceCard, Summary, Debts } from "./dashboard";
import { EditButton, templates } from "./editor";
import { BusinessChart, PlanVsActualChart } from "./charts";
import { businessProjection, active, num, text, dollars, fmtDate, type Entry } from "./model";
import { toast } from "sonner";
export function BusinessPage() {
  const { data, save, upsert, period } = useFinance();
  const [selected, setSelected] = useState(""),
    [notes, setNotes] = useState(""),
    [view, setView] = useState<"plan" | "actuals">("plan");
  const business =
    active(data.businesses).find((b) => b.id === selected) ?? active(data.businesses)[0];
  useEffect(() => {
    setNotes(business ? text(business, "notes") : "");
  }, [business?.id, business?.["notes"]]);
  async function addBusiness() {
    const name = window.prompt("Business name");
    if (!name?.trim()) return;
    const id = crypto.randomUUID(),
      scenarioId = crypto.randomUUID();
    await save({
      ...data,
      businesses: [
        ...data.businesses,
        { ...templates.businesses, id, name: name.trim(), scenario_id: scenarioId },
      ],
      business_assumptions: [
        ...data.business_assumptions,
        {
          ...templates.business_assumptions,
          id: crypto.randomUUID(),
          business_id: id,
          overhead: [{ name: "Rent & license", amount: 1000, start_month: 1, end_month: 12 }],
        },
      ],
      business_scenarios: [
        ...data.business_scenarios,
        { ...templates.business_scenarios, id: scenarioId, name: "Steady start", business_id: id },
      ],
    });
    setSelected(id);
  }
  if (!business)
    return (
      <>
        <PageHeading title="My businesses" subtitle="The big picture for every little venture." />
        <EmptyWorkspace />
        <Button variant="wizard" onClick={() => void addBusiness()}>
          <Plus />
          Add business
        </Button>
      </>
    );
  const projection = businessProjection(data, business),
    a = projection.assumptions,
    rows = projection.months,
    first = rows[0];
  const yearly = period === "Year";
  const sum = (key: "revenue" | "net" | "after") =>
    yearly ? rows.slice(0, 12).reduce((v, m) => v + m[key], 0) : (first?.[key] ?? 0);
  const overhead = Array.isArray(a["overhead"]) ? (a["overhead"] as Entry[]) : [];
  const scenarios = active(data.business_scenarios).filter((s) => s.business_id === business.id),
    hires = active(data.hires).filter((h) => h.business_id === business.id);
  const startup = Array.isArray(business["startup"]) ? (business["startup"] as Entry[]) : [];
  return (
    <>
      <PageHeading title="My businesses" subtitle="The big picture for every little venture." />
      <EmptyWorkspace />
      <div className="business-tabs">
        {active(data.businesses).map((b) => (
          <Button
            key={b.id}
            variant="outline"
            className={business.id === b.id ? "selected-business" : ""}
            onClick={() => setSelected(b.id)}
          >
            <Store />
            {b.name}
          </Button>
        ))}
        <Button variant="ghost" onClick={() => void addBusiness()}>
          <Plus />
          Add business
        </Button>
      </div>
      <div className="business-heading">
        <div className="business-identity">
          <div className="business-icon">
            <Store />
          </div>
          <div>
            <h2>{business.name}</h2>
            <p>
              <span className="status-dot" /> {text(business, "status", "Planning")} · Opens{" "}
              {fmtDate(text(business, "date"))}
            </p>
          </div>
          <EditButton collection="businesses" entry={business} />
        </div>
        <div className="business-controls">
          <select
            aria-label="Business scenario"
            value={projection.scenario.id}
            onChange={(e) =>
              void upsert("businesses", { ...business, scenario_id: e.target.value })
            }
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {dollars(num(s, "daily_sales"))}/day
              </option>
            ))}
          </select>
          <EditButton collection="business_scenarios" defaults={{ business_id: business.id }} />
          <EditButton collection="business_scenarios" entry={projection.scenario} />
        </div>
      </div>
      <div className="summary-grid">
        <Summary
          label="Revenue"
          value={dollars(sum("revenue"))}
          sub={`Sales this ${period.toLowerCase()}`}
          icon={<ArrowDownLeft />}
          featured
        />
        <Summary
          label="Net profit"
          value={dollars(sum("net"))}
          sub="After costs & owner pay"
          icon={<TrendingUp />}
        />
        <Summary
          label="Net after debt"
          value={dollars(sum("after"))}
          sub="After all planned repayments"
          icon={<Wallet />}
          tone="positive"
        />
        <Summary
          label="Break-even sales / day"
          value={dollars(projection.breakEven)}
          sub={`${Math.ceil(projection.breakEven / Math.max(1, num(a, "ticket", 20)))} orders per day`}
          icon={<Target />}
        />
      </div>
      <div className="insight-strip">
        <CalendarCheck />
        <p>
          <strong>A business that pays you back.</strong> Planned owner pay:{" "}
          <strong className="positive">{dollars(num(a, "owner_pay"))}/month</strong>. Owner
          repayments: {dollars(num(a, "owner_repayment"))}/month. Both are included in your personal
          income.
        </p>
      </div>
      <div className="business-view-toggle">
        <Button
          variant={view === "plan" ? "wizard" : "outline"}
          size="sm"
          onClick={() => setView("plan")}
        >
          Plan
        </Button>
        <Button
          variant={view === "actuals" ? "wizard" : "outline"}
          size="sm"
          onClick={() => setView("actuals")}
        >
          <ClipboardList />
          Actuals
        </Button>
      </div>
      {view === "actuals" && (
        <ActualsSection business={business} projection={projection} />
      )}
      <div className="business-grid" style={view === "actuals" ? { display: "none" } : undefined}>
        <FinanceCard
          title="Operating assumptions"
          icon={<SlidersHorizontal />}
          action={<EditButton collection="business_assumptions" entry={a} />}
        >
          <div className="assumption-grid">
            {[
              ["Opening date", fmtDate(text(business, "date"))],
              ["Days open / week", num(a, "days")],
              ["Hours / day", num(a, "hours")],
              ["Average ticket", dollars(num(a, "ticket"))],
              ["Daily sales", dollars(num(projection.scenario, "daily_sales"))],
              ["Food & packaging", `${num(a, "food")}%`],
              ["Delivery fees", `${num(a, "delivery")}%`],
              ["Processing", `${num(a, "processing")}%`],
              ["Gross margin", `${Math.round(projection.margin * 100)}%`],
              ["Owner pay", dollars(num(a, "owner_pay"))],
              ["Hourly wage", dollars(num(a, "wage"))],
              ["Payroll tax", `${num(a, "payroll_tax")}%`],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </FinanceCard>
        <FinanceCard
          title="Fixed overhead"
          subtitle="A little room for the costs that change over time."
          icon={<Receipt />}
          action={<EditButton collection="business_assumptions" entry={a} />}
        >
          {overhead.map((e, i) => (
            <div key={i} className="overhead-row">
              <div>
                {e.name}
                <small>
                  Months {num(e, "start_month", 1)}–{num(e, "end_month", 12)}
                </small>
              </div>
              <strong>{dollars(num(e, "amount"))}/mo</strong>
            </div>
          ))}
          <div className="overhead-row">
            <strong>This month’s overhead</strong>
            <strong>{dollars(first?.fixed ?? 0)}</strong>
          </div>
          <EditButton
            collection="business_months"
            label="Add monthly override"
            defaults={{ business_id: business.id }}
          />
        </FinanceCard>
        <FinanceCard
          title="Year one, month by month"
          subtitle="Your revenue, costs and take-home picture."
          icon={<ChartNoAxesCombined />}
          className="full"
        >
          <BusinessChart rows={rows.slice(0, 12)} />
          <AdaptiveTable>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Start date</th>
                  {[
                    "Revenue",
                    "Food & fees",
                    "Overhead",
                    "Labor",
                    "Net profit",
                    "Debt",
                    "Owner repayment",
                    "Net after debt",
                  ].map((k) => (
                    <th key={k} className="numeric">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 12).map((r, i) => (
                  <tr key={i}>
                    <td>{r.month}</td>
                    <td>{r.date}</td>
                    {[
                      r.revenue,
                      r.costs,
                      r.fixed,
                      r.labor,
                      r.net,
                      r.debt,
                      r.repayment,
                      r.after,
                    ].map((n, j) => (
                      <td key={j} className={`numeric ${j === 7 ? "positive" : ""}`}>
                        {dollars(n)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}>Year 1 total</td>
                  {(
                    [
                      "revenue",
                      "costs",
                      "fixed",
                      "labor",
                      "net",
                      "debt",
                      "repayment",
                      "after",
                    ] as const
                  ).map((k) => (
                    <td key={k} className="numeric">
                      {dollars(rows.slice(0, 12).reduce((v, r) => v + r[k], 0))}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </AdaptiveTable>
        </FinanceCard>
        <FinanceCard
          title="First eight weeks"
          subtitle="The steady build from opening day."
          icon={<TrendingUp />}
          className="full"
        >
          <AdaptiveTable>
            <table className="data-table">
              <thead>
                <tr>
                  {[
                    "Week",
                    "Starting",
                    "Sales / day",
                    "Orders / day",
                    "Revenue",
                    "Staff",
                    "Labor",
                    "Net after debt",
                  ].map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 8 }, (_, i) => {
                  const date = new Date(`${text(business, "date")}T12:00:00`);
                  date.setDate(date.getDate() + i * 7);
                  const sales =
                    num(projection.scenario, "daily_sales") *
                    (1 + num(projection.scenario, "growth") / 100) ** (i / 4);
                  const staff = hires.filter(
                    (h) => sales >= num(h, "threshold") && i + 1 >= num(h, "week", 1),
                  );
                  const labor = staff.reduce(
                    (v, h) =>
                      v + num(h, "hours") * num(h, "wage") * (1 + num(a, "payroll_tax") / 100),
                    0,
                  );
                  const revenue = sales * num(a, "days", 5);
                  return (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{fmtDate(date.toISOString().slice(0, 10))}</td>
                      <td>{dollars(sales)}</td>
                      <td>{Math.round(sales / Math.max(1, num(a, "ticket", 20)))}</td>
                      <td>{dollars(revenue)}</td>
                      <td>{staff.length}</td>
                      <td>{dollars(labor)}</td>
                      <td className="positive">
                        {dollars(
                          revenue * projection.margin -
                            ((first?.fixed ?? 0) * 12) / 52 -
                            labor -
                            ((num(a, "owner_pay") +
                              (first?.debt ?? 0) +
                              num(a, "owner_repayment")) *
                              12) /
                              52,
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </AdaptiveTable>
        </FinanceCard>
        <FinanceCard
          title="Hiring plan"
          icon={<Users />}
          action={<EditButton collection="hires" defaults={{ business_id: business.id }} />}
        >
          {hires.map((h) => (
            <div className="overhead-row" key={h.id}>
              <div>
                <strong>{h.name}</strong>
                <small>
                  When sales reach {dollars(num(h, "threshold"))}/day · week {num(h, "week")}
                </small>
                <small>
                  {text(h, "schedule")} · {num(h, "hours")} hours/week
                </small>
                <small>
                  {dollars(
                    ((num(h, "hours") * num(h, "wage") * 52) / 12) *
                      (1 + num(a, "payroll_tax") / 100),
                  )}
                  /month including payroll tax
                </small>
              </div>
              <EditButton collection="hires" entry={h} />
            </div>
          ))}
          {!hires.length ? <p className="empty-state">No hires planned.</p> : null}
        </FinanceCard>
        <FinanceCard title="Your break-even point" icon={<Target />}>
          <div className="break-grid">
            <div>
              <small>Before debt</small>
              <strong className="purple">{dollars(projection.breakEven)}</strong>
              <p>
                {Math.ceil(projection.breakEven / Math.max(1, num(a, "ticket", 20)))} orders / day
              </p>
            </div>
            <div>
              <small>After debt</small>
              <strong className="positive">{dollars(projection.breakEvenAfter)}</strong>
              <p>
                {Math.ceil(projection.breakEvenAfter / Math.max(1, num(a, "ticket", 20)))} orders /
                day
              </p>
            </div>
          </div>
          {hires.map((h) => (
            <div className="overhead-row" key={h.id}>
              <span>With {h.name}</span>
              <strong>
                {dollars(
                  projection.breakEven +
                    (((num(h, "hours") * num(h, "wage") * 52) / 12) *
                      (1 + num(a, "payroll_tax") / 100)) /
                      Math.max(0.01, projection.margin) /
                      Math.max(1, projection.days),
                )}
                /day
              </strong>
            </div>
          ))}
        </FinanceCard>
        <Debts businessId={business.id} />
        <FinanceCard
          title="Startup & one-time costs"
          icon={<Receipt />}
          action={<EditButton collection="businesses" entry={business} />}
        >
          {startup.map((e, i) => (
            <div className="overhead-row" key={i}>
              <div>
                {e.name}
                <small>
                  {fmtDate(text(e, "date"))} · Paid from {text(e, "paid_from", "Business")}
                </small>
                <small>{e["repaid"] ? "Repaid to owner" : "Not yet repaid to owner"}</small>
              </div>
              <strong>{dollars(num(e, "amount"))}</strong>
            </div>
          ))}
        </FinanceCard>
        <FinanceCard title="Scenario comparison" icon={<GitCompareArrows />} className="full">
          <AdaptiveTable>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Scenario</th>
                  <th>Sales / day</th>
                  <th>Year 1 revenue</th>
                  <th>Year 1 profit</th>
                  <th>Net after debt</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s) => {
                  const p = businessProjection(data, business, s.id);
                  return (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{dollars(num(s, "daily_sales"))}</td>
                      {(["revenue", "net", "after"] as const).map((k) => (
                        <td key={k} className={k === "after" ? "positive" : ""}>
                          {dollars(p.months.slice(0, 12).reduce((v, r) => v + r[k], 0))}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </AdaptiveTable>
          <BusinessChart
            rows={scenarios.map((s) => {
              const p = businessProjection(data, business, s.id);
              return {
                month: s.name,
                revenue: p.months.slice(0, 12).reduce((v, r) => v + r.revenue, 0),
                after: p.months.slice(0, 12).reduce((v, r) => v + r.after, 0),
              };
            })}
          />
        </FinanceCard>
        <FinanceCard title="Business notes" icon={<NotebookPen />} className="full">
          <textarea
            aria-label="Business notes"
            className="note-area"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="notes-actions">
            <Button
              variant="wizard"
              onClick={() => void upsert("businesses", { ...business, notes })}
            >
              Save notes
            </Button>
          </div>
        </FinanceCard>
      </div>
    </>
  );
}

function ActualsSection({
  business,
  projection,
}: {
  business: Entry;
  projection: ReturnType<typeof businessProjection>;
}) {
  const { data, upsert, save, saving } = useFinance();
  const [metric, setMetric] = useState<"revenue" | "net" | "after">("revenue");
  const [saleDate, setSaleDate] = useState(new Date().toISOString().slice(0, 10));
  const [saleAmount, setSaleAmount] = useState("");
  const [saleOrders, setSaleOrders] = useState("");
  const [saleNotes, setSaleNotes] = useState("");

  const dailySales = active(data.business_daily_sales)
    .filter((e) => e.business_id === business.id)
    .sort((a, b) => text(a, "date").localeCompare(text(b, "date")));
  const actuals = active(data.business_actuals)
    .filter((e) => e.business_id === business.id)
    .sort((a, b) => num(a, "month") - num(b, "month"));
  const a = projection.assumptions;
  const scenarios = active(data.business_scenarios).filter(
    (s) => s.business_id === business.id,
  );

  const openDate = text(business, "date", "2026-12-01");

  const monthlyRollup = useMemo(() => {
    const map = new Map<number, { sales: number; orders: number; days: number }>();
    dailySales.forEach((s) => {
      const d = new Date(text(s, "date") + "T12:00:00");
      const open = new Date(openDate + "T12:00:00");
      const monthDiff =
        (d.getFullYear() - open.getFullYear()) * 12 + d.getMonth() - open.getMonth();
      const monthNum = monthDiff + 1;
      if (monthNum < 1) return;
      const cur = map.get(monthNum) ?? { sales: 0, orders: 0, days: 0 };
      cur.sales += num(s, "sales");
      cur.orders += num(s, "orders");
      cur.days += 1;
      map.set(monthNum, cur);
    });
    return map;
  }, [dailySales, openDate]);

  function getActual(monthNum: number) {
    const manual = actuals.find((a) => num(a, "month") === monthNum);
    if (manual) return manual;
    const rollup = monthlyRollup.get(monthNum);
    if (rollup) return { id: "", name: "", month: monthNum, revenue: rollup.sales } as Entry;
    return null;
  }

  async function addDailySale(e: React.FormEvent) {
    e.preventDefault();
    if (!saleAmount) return;
    await upsert("business_daily_sales", {
      ...templates.business_daily_sales,
      id: crypto.randomUUID(),
      name: `Sales ${saleDate}`,
      business_id: business.id,
      date: saleDate,
      sales: Number(saleAmount),
      orders: Number(saleOrders) || 0,
      notes: saleNotes,
    });
    setSaleAmount("");
    setSaleOrders("");
    setSaleNotes("");
    toast.success("Daily sales logged");
  }

  const planVsActualRows = useMemo(() => {
    return projection.months.slice(0, 12).map((m, i) => {
      const monthNum = i + 1;
      const actual = getActual(monthNum);
      const scenarioA = scenarios[0]
        ? businessProjection(data, business, scenarios[0].id).months[i]
        : m;
      const scenarioB = scenarios[1]
        ? businessProjection(data, business, scenarios[1].id).months[i]
        : null;
      const planA = scenarioA?.[metric] ?? 0;
      const planB = scenarioB?.[metric] ?? planA;
      let actualVal: number | null = null;
      if (actual) {
        if (metric === "revenue") {
          actualVal = num(actual, "revenue");
        } else {
          const rev = num(actual, "revenue");
          const costs =
            num(actual, "food_fees") +
            num(actual, "delivery_fees") +
            num(actual, "processing_fees");
          const overhead = num(actual, "fixed_overhead");
          const labor = num(actual, "labor");
          const owner = m.owner;
          const netVal = rev - costs - overhead - labor - owner;
          if (metric === "net") actualVal = netVal;
          else actualVal = netVal - num(actual, "debt_payment") - num(actual, "owner_repayment");
        }
      }
      return { month: m.month, planA, planB, actual: actualVal };
    });
  }, [projection, metric, actuals, monthlyRollup, scenarios, data, business]);

  const currentMonth = useMemo(() => {
    const now = new Date();
    const open = new Date(openDate + "T12:00:00");
    return (now.getFullYear() - open.getFullYear()) * 12 + now.getMonth() - open.getMonth() + 1;
  }, [openDate]);

  const paceData = useMemo(() => {
    const rollup = monthlyRollup.get(currentMonth);
    if (!rollup || rollup.days === 0) return null;
    const avgDaily = rollup.sales / rollup.days;
    const daysInMonth = num(a, "days", 5) * (52 / 12);
    const projected = avgDaily * daysInMonth;
    const planA = projection.months[currentMonth - 1]?.revenue ?? 0;
    const scenarioB = scenarios[1]
      ? businessProjection(data, business, scenarios[1].id).months[currentMonth - 1]?.revenue ?? 0
      : planA;
    const closerTo =
      Math.abs(projected - planA) <= Math.abs(projected - scenarioB)
        ? scenarios[0]?.name ?? "Plan A"
        : scenarios[1]?.name ?? "Plan B";
    return { avgDaily, projected, closerTo, days: rollup.days, orders: rollup.orders };
  }, [monthlyRollup, currentMonth, projection, scenarios, a, data, business]);

  const hires = active(data.hires).filter((h) => h.business_id === business.id);
  const actualAvgDaily = paceData?.avgDaily ?? 0;

  const fileRef = useRef<HTMLInputElement>(null);
  function handleCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const csv = ev.target?.result as string;
      const lines = csv.split("\n").map((l) => l.split(",").map((c) => c.trim().replace(/^"|"$/g, "")));
      const header = lines[0]?.map((h) => h.toLowerCase()) ?? [];
      const dateCol = header.findIndex((h) => h.includes("date"));
      const salesCol = header.findIndex((h) => h.includes("payout") || h.includes("total") || h.includes("sales") || h.includes("amount"));
      const ordersCol = header.findIndex((h) => h.includes("order") || h.includes("deliveries"));
      if (dateCol < 0 || salesCol < 0) {
        toast.error("CSV must have a date column and a sales/payout/total column");
        return;
      }
      let count = 0;
      const entries: Entry[] = [];
      for (const row of lines.slice(1)) {
        if (!row[dateCol] || !row[salesCol]) continue;
        const dateStr = row[dateCol];
        const parsed = new Date(dateStr);
        if (isNaN(parsed.getTime())) continue;
        const date = parsed.toISOString().slice(0, 10);
        const sales = Math.abs(parseFloat(row[salesCol].replace(/[$,]/g, "")));
        if (isNaN(sales)) continue;
        const orders = ordersCol >= 0 ? parseInt(row[ordersCol] ?? "0") || 0 : 0;
        entries.push({
          ...templates.business_daily_sales,
          id: crypto.randomUUID(),
          name: `Import ${date}`,
          business_id: business.id,
          date,
          sales,
          orders,
          notes: "CSV import",
        });
        count++;
      }
      if (entries.length) {
        await save({
          ...data,
          business_daily_sales: [...data.business_daily_sales, ...entries],
        });
        toast.success(`Imported ${count} daily sales records`);
      } else {
        toast.error("No valid rows found in CSV");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="business-grid">
      <FinanceCard
        title="Log daily sales"
        subtitle="Quick-add today's numbers."
        icon={<ClipboardList />}
        action={
          <>
            <input
              type="file"
              accept=".csv"
              ref={fileRef}
              style={{ display: "none" }}
              onChange={handleCSV}
            />
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload /> Import CSV
            </Button>
          </>
        }
      >
        <form onSubmit={(e) => void addDailySale(e)} className="daily-sales-form">
          <label>
            <span>Date</span>
            <input type="date" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} />
          </label>
          <label>
            <span>Sales ($)</span>
            <input
              type="number"
              step="any"
              placeholder="0"
              value={saleAmount}
              onChange={(e) => setSaleAmount(e.target.value)}
              required
            />
          </label>
          <label>
            <span>Orders</span>
            <input
              type="number"
              placeholder="0"
              value={saleOrders}
              onChange={(e) => setSaleOrders(e.target.value)}
            />
          </label>
          <label className="field-wide">
            <span>Notes</span>
            <input
              type="text"
              placeholder="e.g. DoorDash payout"
              value={saleNotes}
              onChange={(e) => setSaleNotes(e.target.value)}
            />
          </label>
          <Button variant="wizard" type="submit" disabled={saving}>
            <Plus /> Log sale
          </Button>
        </form>
        {dailySales.length > 0 && (
          <div className="daily-sales-log">
            <strong>Recent entries</strong>
            {dailySales.slice(-10).reverse().map((s) => (
              <div className="overhead-row" key={s.id}>
                <div>
                  <span>{fmtDate(text(s, "date"))}</span>
                  <small>
                    {num(s, "orders")} orders · {text(s, "notes")}
                  </small>
                </div>
                <strong>{dollars(num(s, "sales"))}</strong>
              </div>
            ))}
          </div>
        )}
      </FinanceCard>

      {paceData && (
        <FinanceCard title="This month's pace" icon={<Gauge />}>
          <div className="assumption-grid">
            {[
              ["Avg daily sales", dollars(paceData.avgDaily)],
              ["Days logged", paceData.days],
              ["Total orders", paceData.orders],
              ["Projected month revenue", dollars(paceData.projected)],
              ["Tracking closest to", paceData.closerTo],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </FinanceCard>
      )}

      <FinanceCard title="Break-even vs actual" icon={<Target />}>
        <div className="break-grid">
          <div>
            <small>Break-even sales/day</small>
            <strong className="purple">{dollars(projection.breakEven)}</strong>
          </div>
          <div>
            <small>Your avg sales/day</small>
            <strong className={actualAvgDaily >= projection.breakEven ? "positive" : "destructive"}>
              {actualAvgDaily > 0 ? dollars(actualAvgDaily) : "No data yet"}
            </strong>
          </div>
        </div>
        {actualAvgDaily > 0 && (
          <p className="insight-text">
            {actualAvgDaily >= projection.breakEven
              ? "You're above break-even. Keep it up!"
              : `You need ${dollars(projection.breakEven - actualAvgDaily)} more per day to break even.`}
          </p>
        )}
        {hires.map((h) => {
          const threshold = num(h, "threshold");
          const met = actualAvgDaily >= threshold;
          return (
            <div className="overhead-row" key={h.id}>
              <div>
                <span>{h.name} hire threshold</span>
                <small>
                  {dollars(threshold)}/day —{" "}
                  {met ? (
                    <strong className="positive">Threshold met</strong>
                  ) : (
                    <span>Need {dollars(threshold - actualAvgDaily)} more/day</span>
                  )}
                </small>
              </div>
              <strong>{dollars(threshold)}</strong>
            </div>
          );
        })}
      </FinanceCard>

      <FinanceCard
        title="Plan vs actual"
        subtitle="See how reality stacks up against your scenarios."
        icon={<BarChart3 />}
        className="full"
        action={
          <select
            aria-label="Metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as typeof metric)}
          >
            <option value="revenue">Revenue</option>
            <option value="net">Net profit</option>
            <option value="after">Net after debt</option>
          </select>
        }
      >
        <PlanVsActualChart rows={planVsActualRows} metric={metric} />
        <AdaptiveTable>
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th className="numeric">{scenarios[0]?.name ?? "Plan A"}</th>
                <th className="numeric">{scenarios[1]?.name ?? "Plan B"}</th>
                <th className="numeric">Actual</th>
                <th className="numeric">Diff vs plan</th>
              </tr>
            </thead>
            <tbody>
              {planVsActualRows.map((r, i) => {
                const diff = r.actual !== null ? r.actual - r.planA : null;
                const pct =
                  r.actual !== null && r.planA > 0
                    ? ((r.actual - r.planA) / r.planA) * 100
                    : null;
                return (
                  <tr key={i}>
                    <td>{r.month}</td>
                    <td className="numeric">{dollars(r.planA)}</td>
                    <td className="numeric">{dollars(r.planB)}</td>
                    <td className="numeric">
                      {r.actual !== null ? dollars(r.actual) : "—"}
                    </td>
                    <td
                      className={`numeric ${diff !== null ? (diff >= 0 ? "positive" : "destructive") : ""}`}
                    >
                      {diff !== null
                        ? `${diff >= 0 ? "+" : ""}${dollars(diff)} (${pct !== null ? `${pct >= 0 ? "+" : ""}${pct.toFixed(0)}%` : ""})`
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td className="numeric">
                  {dollars(planVsActualRows.reduce((v, r) => v + r.planA, 0))}
                </td>
                <td className="numeric">
                  {dollars(planVsActualRows.reduce((v, r) => v + r.planB, 0))}
                </td>
                <td className="numeric">
                  {dollars(
                    planVsActualRows.reduce(
                      (v, r) => v + (r.actual ?? 0),
                      0,
                    ),
                  )}
                </td>
                <td className="numeric">
                  {(() => {
                    const totalActual = planVsActualRows
                      .filter((r) => r.actual !== null)
                      .reduce((v, r) => v + (r.actual ?? 0), 0);
                    const totalPlan = planVsActualRows
                      .filter((r) => r.actual !== null)
                      .reduce((v, r) => v + r.planA, 0);
                    const diff = totalActual - totalPlan;
                    return totalPlan > 0
                      ? `${diff >= 0 ? "+" : ""}${dollars(diff)}`
                      : "—";
                  })()}
                </td>
              </tr>
            </tfoot>
          </table>
        </AdaptiveTable>
      </FinanceCard>

      <FinanceCard
        title="Monthly actuals"
        subtitle="Enter or review monthly totals."
        icon={<ChartNoAxesCombined />}
        className="full"
        action={
          <EditButton
            collection="business_actuals"
            label="Add month"
            defaults={{ business_id: business.id }}
          />
        }
      >
        <AdaptiveTable>
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th className="numeric">Revenue</th>
                <th className="numeric">Food & fees</th>
                <th className="numeric">Overhead</th>
                <th className="numeric">Labor</th>
                <th className="numeric">Debt</th>
                <th className="numeric">Owner repay</th>
                <th className="numeric">Edit</th>
              </tr>
            </thead>
            <tbody>
              {projection.months.slice(0, 12).map((m, i) => {
                const monthNum = i + 1;
                const actual = actuals.find((a) => num(a, "month") === monthNum);
                const rollup = monthlyRollup.get(monthNum);
                return (
                  <tr key={i}>
                    <td>{m.month}</td>
                    <td className="numeric">
                      {actual
                        ? dollars(num(actual, "revenue"))
                        : rollup
                          ? dollars(rollup.sales)
                          : "—"}
                    </td>
                    <td className="numeric">
                      {actual
                        ? dollars(
                            num(actual, "food_fees") +
                              num(actual, "delivery_fees") +
                              num(actual, "processing_fees"),
                          )
                        : "—"}
                    </td>
                    <td className="numeric">
                      {actual ? dollars(num(actual, "fixed_overhead")) : "—"}
                    </td>
                    <td className="numeric">
                      {actual ? dollars(num(actual, "labor")) : "—"}
                    </td>
                    <td className="numeric">
                      {actual ? dollars(num(actual, "debt_payment")) : "—"}
                    </td>
                    <td className="numeric">
                      {actual ? dollars(num(actual, "owner_repayment")) : "—"}
                    </td>
                    <td>
                      {actual ? (
                        <EditButton collection="business_actuals" entry={actual} />
                      ) : (
                        <EditButton
                          collection="business_actuals"
                          defaults={{
                            business_id: business.id,
                            month: monthNum,
                            revenue: rollup?.sales ?? 0,
                          }}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </AdaptiveTable>
      </FinanceCard>
    </div>
  );
}
