import { AdaptiveTable } from "./adaptive-table";
import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  PiggyBank,
  CreditCard,
  Landmark,
  CalendarCheck,
  Gauge,
  Sparkles,
  SlidersHorizontal,
  GripVertical,
  TrendingUp,
  CircleDollarSign,
  ChartNoAxesCombined,
  ChevronRight,
  Shield,
  Plane,
  Sprout,
  Check,
  CalendarDays,
  Plus,
  ChevronDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useFinance, defaultCards } from "./context";
import { PageHeading, EmptyWorkspace } from "./shell";
import { EditButton } from "./editor";
import { FlowChart, BalanceChart, IncomeChart, chartColors } from "./charts";
import {
  totals,
  cashFlow,
  dollars,
  num,
  text,
  active,
  debtBalance,
  payoffSchedule,
  utilizationTone,
  payBill,
  businessProjection,
  fmtDate,
  type Entry,
} from "./model";
export function Summary({
  label,
  value,
  sub,
  icon,
  featured = false,
  compact = false,
  tone = "",
}: {
  label: string;
  value: string;
  sub: string;
  icon: ReactNode;
  featured?: boolean;
  compact?: boolean;
  tone?: string;
}) {
  return (
    <div className={`summary-card ${featured ? "featured" : ""} ${compact ? "compact" : ""}`}>
      <div className="summary-label">
        {label}
        {icon}
      </div>
      <div className={`summary-value ${featured ? "gradient-text" : ""} ${tone}`}>{value}</div>
      <div className="summary-sub">
        {featured ? <ArrowUpRight /> : null}
        {sub}
      </div>
    </div>
  );
}
export function FinanceCard({
  title,
  subtitle,
  icon,
  children,
  className = "",
  action,
  id,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
  id?: string;
}) {
  const { layout, setLayout } = useFinance();
  return (
    <section
      className={`finance-card ${className}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const from = e.dataTransfer.getData("text/plain");
        if (!id || !from || from === id) return;
        const order = layout.order.filter((v) => v !== from);
        const index = order.indexOf(id);
        order.splice(Math.max(0, index), 0, from);
        setLayout({ ...layout, order });
      }}
    >
      <div className="card-header">
        <h2 className="card-title">
          {icon}
          {title}
        </h2>
        <div className="card-actions">
          {action}
          {id ? (
            <span
              className="drag-handle"
              draggable
              title="Reorder card"
              aria-label={`Drag ${title} to reorder`}
              onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
            >
              <GripVertical />
            </span>
          ) : null}
        </div>
      </div>
      {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
      <div className="card-body">{children}</div>
    </section>
  );
}
export function Progress({ value, tone = "purple" }: { value: number; tone?: string }) {
  return (
    <div
      className={`progress-track ${tone}-track`}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}
export function PersonalDashboard() {
  const { data, period, layout, setLayout, loading } = useFinance();
  const t = totals(data),
    plan = payoffSchedule(data),
    factor = period === "Year" ? 12 : 1;
  const [customize, setCustomize] = useState(false);
  const order = [...layout.order, ...defaultCards.filter((k) => !layout.order.includes(k))];
  if (loading) return <div className="empty-state">Loading your finances…</div>;
  const sections: Record<string, ReactNode> = {
    cashflow: <CashFlow />,
    income: <Income />,
    expenses: <Expenses />,
    savings: <Savings />,
    debts: <Debts />,
    payoff: <Payoff />,
    month: <ThisMonth />,
  };
  return (
    <>
      <PageHeading title="Personal overview" subtitle="A little clarity. A lot more possibility." />
      <EmptyWorkspace />
      <div className="overview-toolbar">
        <h2 className="section-label">
          At a glance <span>{period === "Month" ? "This month" : "This year"}</span>
        </h2>
        <Button variant="ghost" size="sm" onClick={() => setCustomize(true)}>
          <SlidersHorizontal />
          Customize
        </Button>
      </div>
      <div className="summary-grid">
        <Summary
          label="Total income"
          value={dollars(t.income * factor)}
          sub="All your income, together"
          icon={<ArrowDownLeft />}
          featured
        />
        <Summary
          label="Total expenses"
          value={dollars(t.expenses * factor)}
          sub="Across your spending categories"
          icon={<ArrowUpRight />}
        />
        <Summary
          label="Left over"
          value={dollars(t.left * factor)}
          sub="After spending, saving & debt"
          icon={<Wallet />}
          tone="positive"
        />
        <Summary
          label="Total savings"
          value={dollars(t.savings)}
          sub={`${dollars(t.contributions * factor)} set aside / ${period.toLowerCase()}`}
          icon={<PiggyBank />}
        />
        <Summary
          label="Total debt"
          value={dollars(t.debt)}
          sub="Personal + business balances"
          icon={<CreditCard />}
          compact
        />
        <Summary
          label="Net worth"
          value={dollars(t.netWorth)}
          sub="Cash & savings, minus debt"
          icon={<Landmark />}
          compact
        />
        <Summary
          label="Debt-free date"
          value={plan.debtFree === "Beyond 13 months" ? "Planning ahead" : plan.debtFree}
          sub="At your current payment pace"
          icon={<CalendarCheck />}
          compact
          tone="purple"
        />
        <Summary
          label="Credit utilization"
          value={`${Math.round(t.utilization)}%`}
          sub={
            t.utilization <= 30
              ? "Keeping your credit in a good place"
              : "Room to bring your balances down"
          }
          icon={<Gauge />}
          compact
          tone={utilizationTone(t.utilization)}
        />
      </div>
      <div className="insight-strip">
        <Sparkles />
        <p>
          <strong>You’re making room for your future.</strong> You have{" "}
          <strong className="positive">{dollars(t.left * factor)}</strong> left after your planned
          spending, savings and payments.
        </p>
        <Link to="/goals">
          See your goals <ArrowUpRight />
        </Link>
      </div>
      <div className="dashboard-grid">
        {order
          .filter((k) => !layout.hidden.includes(k))
          .map((k) => (
            <div
              className={
                k === "cashflow" || k === "payoff"
                  ? "contents"
                  : k === "debts"
                    ? "contents"
                    : "contents"
              }
              key={k}
            >
              {sections[k]}
            </div>
          ))}
      </div>
      <Dialog open={customize} onOpenChange={setCustomize}>
        <DialogContent>
          <DialogTitle>Make this space yours</DialogTitle>
          <DialogDescription>Dashboard cards</DialogDescription>
          <div className="customize-list">
            {order.map((k, i) => (
              <div key={k} className="customize-item">
                <input
                  type="checkbox"
                  aria-label={`Show ${k}`}
                  checked={!layout.hidden.includes(k)}
                  onChange={(e) =>
                    setLayout({
                      ...layout,
                      hidden: e.target.checked
                        ? layout.hidden.filter((v) => v !== k)
                        : [...layout.hidden, k],
                    })
                  }
                />
                <span>{k === "month" ? "This month" : k === "cashflow" ? "Cash flow" : k}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Move ${k} up`}
                  disabled={i === 0}
                  onClick={() => {
                    const next = [...order];
                    const a = next[i],
                      b = next[i - 1];
                    if (!a || !b) return;
                    next[i - 1] = a;
                    next[i] = b;
                    setLayout({ ...layout, order: next });
                  }}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Move ${k} down`}
                  disabled={i === order.length - 1}
                  onClick={() => {
                    const next = [...order];
                    const a = next[i],
                      b = next[i + 1];
                    if (!a || !b) return;
                    next[i + 1] = a;
                    next[i] = b;
                    setLayout({ ...layout, order: next });
                  }}
                >
                  <ArrowDown />
                </Button>
              </div>
            ))}
          </div>
          <Button variant="wizard" onClick={() => setCustomize(false)}>
            Done
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
function CashFlow() {
  const { data, period } = useFinance();
  const t = totals(data),
    rows = cashFlow(data),
    factor = period === "Year" ? 12 : 1;
  const [table, setTable] = useState(false);
  return (
    <FinanceCard
      id="cashflow"
      title="Cash flow"
      subtitle="Your money in and out, with a little look ahead."
      icon={<ChartNoAxesCombined />}
      className="wide"
      action={
        <Button
          variant="ghost"
          size="icon"
          title="Show cash flow table"
          aria-label="Show cash flow table"
          onClick={() => setTable(!table)}
        >
          <ChevronDown />
        </Button>
      }
    >
      <div className="chart-totals">
        <div>
          <small>
            <i className="legend-dot" />
            Money in
          </small>
          <strong className="positive">{dollars(t.income * factor)}</strong>
        </div>
        <div>
          <small>
            <i className="legend-dot purple-dot" />
            Money out
          </small>
          <strong>{dollars((t.income - t.left) * factor)}</strong>
        </div>
      </div>
      <FlowChart rows={rows} />
      <div className="chart-footer">
        <span>13-month projection · Dec 2026 – Dec 2027</span>
        <span>{dollars(rows.at(-1)?.cash ?? 0)} projected cash</span>
      </div>
      {table ? (
        <AdaptiveTable>
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Money in</th>
                <th>Money out</th>
                <th>Ending cash</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{r.month}</td>
                  <td>{dollars(r.income)}</td>
                  <td>{dollars(r.out)}</td>
                  <td>{dollars(r.cash)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdaptiveTable>
      ) : null}
    </FinanceCard>
  );
}
function Income() {
  const { data, period } = useFinance();
  const t = totals(data),
    factor = period === "Year" ? 12 : 1;
  const rows = [
    ...active(data.income_streams).map((e) => ({
      name: e.name,
      value:
        num(e, "amount") *
        (text(e, "frequency") === "Weekly"
          ? 52 / 12
          : text(e, "frequency") === "Biweekly"
            ? 26 / 12
            : 1),
      entry: e,
    })),
    ...active(data.businesses).map((e) => ({
      name: e.name,
      value: (() => {
        const m = businessProjection(data, e).months[0];
        return (m?.owner ?? 0) + (m?.repayment ?? 0);
      })(),
      entry: e,
    })),
  ].filter((r) => r.value > 0);
  return (
    <FinanceCard
      id="income"
      title="Income streams"
      subtitle="A place for every way you earn."
      icon={<CircleDollarSign />}
      action={<EditButton collection="income_streams" />}
    >
      <div className="income-visual">
        <IncomeChart rows={rows} />
        <div className="donut-center">
          <small>Total income</small>
          <strong>{dollars(t.income * factor)}</strong>
        </div>
      </div>
      <div className="income-list">
        {rows.map((r, i) => (
          <div key={r.name} className="income-line">
            <i className="legend-dot" style={{ background: chartColors[i % chartColors.length] }} />
            <div>
              {r.name}
              <small>
                {r.entry.business_id || data.businesses.some((b) => b.id === r.entry.id)
                  ? "Owner pay · monthly"
                  : `${text(r.entry, "frequency", "Monthly")} · next ${fmtDate(text(r.entry, "date"))}`}
              </small>
            </div>
            <strong>{dollars(r.value * factor)}</strong>
            <span className="edit-inline">
              <EditButton
                collection={
                  data.businesses.some((b) => b.id === r.entry.id) ? "businesses" : "income_streams"
                }
                entry={r.entry}
              />
            </span>
          </div>
        ))}
      </div>
    </FinanceCard>
  );
}
function Expenses() {
  const { data, period } = useFinance();
  const rows = active(data.expenses).filter((e) => !e.business_id),
    total = rows.reduce((v, e) => v + num(e, "amount"), 0),
    budget = rows.reduce((v, e) => v + num(e, "budget"), 0),
    factor = period === "Year" ? 12 : 1;
  return (
    <FinanceCard
      id="expenses"
      title="Expenses"
      subtitle="What’s going out, and where it’s going."
      icon={<ArrowUpRight />}
      action={<EditButton collection="expenses" />}
    >
      <div className="budget-total">
        <strong>{dollars(total * factor)}</strong>
        <span>of {dollars(budget * factor)} budget</span>
      </div>
      {rows.map((e, i) => (
        <div className="budget-line" key={e.id}>
          <div className="budget-label">
            <span>{e.name}</span>
            <span className={num(e, "amount") > num(e, "budget") ? "red" : ""}>
              {dollars(num(e, "amount") * factor)} / {dollars(num(e, "budget") * factor)}
            </span>
          </div>
          <Progress
            value={num(e, "budget") ? (num(e, "amount") / num(e, "budget")) * 100 : 0}
            tone={num(e, "amount") > num(e, "budget") ? "red" : i % 2 ? "pink" : "purple"}
          />
        </div>
      ))}
      <div className="budget-footer">
        <span>
          Fixed{" "}
          {dollars(
            rows.filter((e) => e["type"] === "Fixed").reduce((v, e) => v + num(e, "amount"), 0) *
              factor,
          )}
        </span>
        <span>
          Variable{" "}
          {dollars(
            rows.filter((e) => e["type"] !== "Fixed").reduce((v, e) => v + num(e, "amount"), 0) *
              factor,
          )}
        </span>
      </div>
    </FinanceCard>
  );
}
function Savings() {
  const { data, period } = useFinance();
  const icons = [Shield, Plane, Sprout];
  return (
    <FinanceCard
      id="savings"
      title="Savings & funds"
      subtitle="Small steps. Meaningful milestones."
      icon={<PiggyBank />}
      action={<EditButton collection="savings_accounts" />}
    >
      {active(data.savings_accounts).map((e, i) => {
        const Icon = icons[i % icons.length] ?? Shield;
        return (
          <div className="savings-item" key={e.id}>
            <div className="savings-item-heading">
              <div className="savings-name">
                <span className="fund-icon">
                  <Icon />
                </span>
                <div>
                  {e.name}
                  <small>
                    {dollars(num(e, "contribution") * (period === "Year" ? 12 : 1))} /{" "}
                    {period.toLowerCase()}
                  </small>
                </div>
              </div>
              <strong>{dollars(num(e, "balance"))}</strong>
            </div>
            <Progress
              value={num(e, "target") ? (num(e, "balance") / num(e, "target")) * 100 : 0}
              tone={i % 2 ? "pink" : "purple"}
            />
            <div className="fund-meta">
              <span>
                {Math.round(num(e, "target") ? (num(e, "balance") / num(e, "target")) * 100 : 0)}%
                of goal
              </span>
              <span>Target {dollars(num(e, "target"))}</span>
              <EditButton collection="savings_accounts" entry={e} />
            </div>
          </div>
        );
      })}
    </FinanceCard>
  );
}
export function ThisMonth() {
  const { data, save } = useFinance();
  const bills = active(data.bills)
    .filter((e) => !e["paid"])
    .sort((a, b) => text(a, "date").localeCompare(text(b, "date")));
  return (
    <FinanceCard
      id="month"
      title="This month"
      subtitle="A few things to keep on your radar."
      icon={<CalendarDays />}
      action={<span className="due-chip">{bills.length} upcoming</span>}
    >
      {bills.slice(0, 4).map((b) => (
        <div className="bill-item" key={b.id}>
          <div className="bill-date">
            <small>
              {new Date(`${text(b, "date", "2026-12-01")}T12:00:00`)
                .toLocaleString("en-US", { month: "short" })
                .toUpperCase()}
            </small>
            <strong>{String(new Date(`${text(b, "date", "2026-12-01")}T12:00:00`).getDate()).padStart(2, "0")}</strong>
          </div>
          <div className="bill-copy">
            <strong>{b.name}</strong>
            <small>
              {b.business_id
                ? data.businesses.find((e) => e.id === b.business_id)?.name
                : "Personal"}{" "}
              · {b["debt_id"] ? "Debt payment" : "Bill"}
            </small>
          </div>
          <span className="bill-price">{dollars(num(b, "amount"))}</span>
          <Button
            variant="ghost"
            size="icon"
            title="Mark paid"
            aria-label={`Pay ${b.name}`}
            onClick={() => void save(payBill(data, b.id))}
          >
            <Check />
          </Button>
        </div>
      ))}
      {!bills.length ? <p className="empty-state">All caught up.</p> : null}
      <Link to="/calendar" className="text-link">
        Open calendar <ChevronRight />
      </Link>
    </FinanceCard>
  );
}
export function Debts({ businessId }: { businessId?: string }) {
  const { data, save, period } = useFinance();
  const rows = active(data.debts).filter((e) =>
    businessId ? e.business_id === businessId : !e.business_id,
  );
  return (
    <FinanceCard
      {...(!businessId ? { id: "debts" } : {})}
      title={businessId ? "Business debts" : "Debts, with a plan"}
      subtitle="Every payment is a step closer to freedom."
      icon={<CreditCard />}
      className="full"
      action={
        <EditButton collection="debts" defaults={businessId ? { business_id: businessId } : {}} />
      }
    >
      <div className="debt-list">
        {rows.map((d) => {
          const balance = debtBalance(data, d),
            util = num(d, "limit") ? (balance / num(d, "limit")) * 100 : 0;
          return (
            <div className="debt-item" key={d.id}>
              <div className="debt-head">
                <strong>{d.name}</strong>
                <EditButton collection="debts" entry={d} />
              </div>
              <div className="debt-owner">
                {d.business_id
                  ? data.businesses.find((b) => b.id === d.business_id)?.name
                  : "Personal"}{" "}
                · {num(d, "apr")}% APR
              </div>
              <div className="debt-number">{dollars(balance)}</div>
              <Progress
                value={
                  num(d, "limit")
                    ? util
                    : Math.max(0, (1 - balance / Math.max(1, num(d, "balance"))) * 100)
                }
                tone={utilizationTone(util)}
              />
              <div className="fund-meta">
                <span>
                  {num(d, "limit") ? `${Math.round(util)}% utilization` : "Payoff progress"}
                </span>
                <span>{num(d, "limit") ? `${dollars(num(d, "limit"))} limit` : ""}</span>
              </div>
              <div className="debt-meta">
                <div>
                  <small>Minimum / month</small>
                  {dollars(num(d, "minimum"))}
                </div>
                <div>
                  <small>Plan / {period.toLowerCase()}</small>
                  {dollars(num(d, "payment") * (period === "Year" ? 12 : 1))}
                </div>
                <div>
                  <small>Monthly fee</small>
                  {dollars(num(d, "fee"))}
                </div>
                <div>
                  <small>Payoff</small>
                  {payoffSchedule({ ...data, debts: [d] }).debtFree}
                </div>
              </div>
              <div className="debt-bottom">
                <span>{balance === 0 ? "Paid in full" : "A little closer, every month."}</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={balance === 0}
                  onClick={() => {
                    const value = window.prompt(
                      "Payment amount",
                      String(Math.min(balance, num(d, "payment"))),
                    );
                    if (value === null) return;
                    const amount = Number(value);
                    if (!Number.isFinite(amount) || amount <= 0 || amount > balance) {
                      return;
                    }
                    void save({
                      ...data,
                      accounts: data.accounts.map((a, i) =>
                        i === 0 ? { ...a, balance: num(a, "balance") - amount } : a,
                      ),
                      debt_payments: [
                        ...data.debt_payments,
                        {
                          id: crypto.randomUUID(),
                          name: `Payment to ${d.name}`,
                          debt_id: d.id,
                          amount,
                          date: new Date().toISOString().slice(0, 10),
                        },
                      ],
                    });
                  }}
                >
                  Record payment
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      {!rows.length ? <p className="empty-state">No debt balances.</p> : null}
    </FinanceCard>
  );
}
function Payoff() {
  const { data } = useFinance();
  const [method, setMethod] = useState("avalanche"),
    [extra, setExtra] = useState(0),
    [table, setTable] = useState(false);
  const plan = payoffSchedule(data, method, extra);
  return (
    <FinanceCard
      id="payoff"
      title="Your debt-free plan"
      subtitle="A clear path from here to paid off."
      icon={<TrendingUp />}
      className="wide"
    >
      <div className="payoff-controls">
        <select
          aria-label="Payoff method"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          <option value="avalanche">Highest interest first</option>
          <option value="snowball">Smallest balance first</option>
          <option value="custom">My custom order</option>
        </select>
        <label>
          Extra / month{" "}
          <input
            type="number"
            min={0}
            aria-label="Extra monthly payment"
            value={extra}
            onChange={(e) => setExtra(Math.max(0, Number(e.target.value)))}
          />
        </label>
      </div>
      <BalanceChart rows={plan.rows} debts={plan.debts} />
      <div className="small-totals">
        <div>
          Projected interest<strong>{dollars(plan.totalInterest)}</strong>
        </div>
        <div>
          Total fees<strong>{dollars(plan.totalFees)}</strong>
        </div>
        <div>
          Debt-free month<strong className="purple">{plan.debtFree}</strong>
        </div>
      </div>
      <Button variant="ghost" size="sm" className="table-toggle" onClick={() => setTable(!table)}>
        {table ? "Hide" : "View"} payment schedule <ChevronDown />
      </Button>
      {table ? (
        <AdaptiveTable>
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                {plan.debts.map((d) => (
                  <th key={d.id}>{d.name}</th>
                ))}
                <th>Interest</th>
                <th>Fees</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {plan.rows.map((r, i) => (
                <tr key={i}>
                  <td>{r.month}</td>
                  {plan.debts.map((d) => (
                    <td key={d.id}>{dollars(Number(r[`${d.id}_payment`]))}</td>
                  ))}
                  <td>{dollars(r.interest)}</td>
                  <td>{dollars(r.fees)}</td>
                  <td>{dollars(r.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdaptiveTable>
      ) : null}
    </FinanceCard>
  );
}
