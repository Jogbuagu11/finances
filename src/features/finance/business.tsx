import { AdaptiveTable } from "./adaptive-table";
import { useState, useEffect } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFinance } from "./context";
import { PageHeading, EmptyWorkspace } from "./shell";
import { FinanceCard, Summary, Debts } from "./dashboard";
import { EditButton, templates } from "./editor";
import { BusinessChart } from "./charts";
import { businessProjection, active, num, text, dollars, type Entry } from "./model";
export function BusinessPage() {
  const { data, save, upsert, period } = useFinance();
  const [selected, setSelected] = useState("fufu"),
    [notes, setNotes] = useState("");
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
              {text(business, "date")}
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
      <div className="business-grid">
        <FinanceCard
          title="Operating assumptions"
          icon={<SlidersHorizontal />}
          action={<EditButton collection="business_assumptions" entry={a} />}
        >
          <div className="assumption-grid">
            {[
              ["Opening date", text(business, "date")],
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
                      <td>{date.toISOString().slice(0, 10)}</td>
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
                  {text(e, "date")} · Paid from {text(e, "paid_from", "Business")}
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
