import { useState } from "react";
import {
  Flag,
  Shield,
  Plane,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Plus,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFinance } from "./context";
import { PageHeading, EmptyWorkspace } from "./shell";
import { Progress } from "./dashboard";
import { EditButton } from "./editor";
import {
  totals,
  payoffSchedule,
  businessProjection,
  num,
  text,
  dollars,
  active,
  payBill,
  fmtDate,
  type Entry,
} from "./model";
export function GoalsPage() {
  const { data } = useFinance();
  const icons = [Shield, Plane, CreditCard];
  const t = totals(data);
  return (
    <>
      <PageHeading
        title="A future worth saving for"
        subtitle="Give every good intention a little direction."
        action={<EditButton collection="goals" label="Add goal" />}
      />
      <EmptyWorkspace />
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-label">
            Active goals
            <Flag />
          </div>
          <div className="summary-value">{active(data.goals).length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">
            Saved so far
            <Shield />
          </div>
          <div className="summary-value positive">{dollars(t.savings)}</div>
        </div>
      </div>
      <div className="goal-grid">
        {active(data.goals).map((g, i) => {
          const fund = data.savings_accounts.find((s) => s.id === g["source_id"]),
            business = data.businesses.find((b) => b.id === g.business_id),
            kind = text(g, "kind", "Savings");
          const balance =
            kind === "Payoff"
              ? Math.max(0, num(g, "target") - t.debt)
              : kind === "Revenue" && business
                ? (businessProjection(data, business).months[0]?.revenue ?? 0)
                : fund
                  ? num(fund, "balance")
                  : num(g, "balance");
          const contribution = fund ? num(fund, "contribution") : 0;
          const target = num(g, "target");
          const done = balance >= target && target > 0;
          const months =
            kind === "Payoff"
              ? payoffSchedule(data).rows.findIndex((r) => r.balance < 1)
              : contribution > 0
                ? Math.ceil(Math.max(0, target - balance) / contribution)
                : -1;
          const date = new Date("2026-12-01T12:00:00");
          if (months >= 0) date.setMonth(date.getMonth() + months);
          const projected = done
            ? "Done"
            : months < 0
              ? "Set a contribution"
              : date.toLocaleString("en-US", { month: "short", year: "numeric" });
          const behind =
            !done && months >= 0 && date > new Date(`${text(g, "date", "2027-12-01")}T12:00:00`);
          const Icon = icons[i % icons.length] ?? Flag;
          return (
            <article className="finance-card goal-card" key={g.id}>
              <div className="goal-top">
                <span className="fund-icon">
                  <Icon />
                </span>
                <span className={`status-chip ${behind ? "behind" : ""}`}>
                  {done ? "Done" : behind ? "Behind" : "On track"}
                </span>
                <EditButton collection="goals" entry={g} />
              </div>
              <h2>{g.name}</h2>
              <p>
                {business?.name ?? "Personal"} · {kind} goal
              </p>
              <div className="goal-number">
                {dollars(balance)} <small>/ {dollars(target)}</small>
              </div>
              <Progress
                value={target ? (balance / target) * 100 : 0}
                tone={i % 2 ? "pink" : "purple"}
              />
              <div className="goal-details">
                <div>
                  <small>Target month</small>
                  <strong>
                    {fmtDate(text(g, "date", "2027-12-01"))}
                  </strong>
                </div>
                <div>
                  <small>Projected month</small>
                  <strong>{projected}</strong>
                </div>
                <div>
                  <small>Progress</small>
                  <strong>{Math.round(target ? (balance / target) * 100 : 0)}%</strong>
                </div>
                <div>
                  <small>Monthly contribution</small>
                  <strong>{dollars(contribution)}</strong>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {!data.goals.length ? (
        <p className="empty-state">Your next chapter starts with a goal.</p>
      ) : null}
    </>
  );
}
export function CalendarPage() {
  const { data, save } = useFinance();
  const [offset, setOffset] = useState(0);
  const start = new Date(2026, 11 + offset, 1, 12);
  const year = start.getFullYear(),
    month = start.getMonth();
  const days = new Date(year, month + 1, 0).getDate(),
    before = start.getDay();
  const incomeIds = new Set(active(data.income_streams).map((e) => e.id));
  const events: Entry[] = [
    ...active(data.bills).filter((e) => !e.name?.toLowerCase().includes("paycheck")).map((e) => ({ ...e, event: "bill" })),
    ...active(data.income_streams).map((e) => ({ ...e, event: "payday" })),
  ]
    .filter((e) => {
      const d = new Date(`${text(e, "date")}T12:00:00`);
      return d.getMonth() === month && d.getFullYear() === year;
    })
    .sort((a, b) => text(a, "date").localeCompare(text(b, "date")));
  const perDay = (day: number) => events.filter((e) => Number(text(e, "date").slice(8)) === day);
  function eventButton(e: Entry) {
    return (
      <Button
        key={e.id}
        variant="ghost"
        className={`calendar-event ${e["event"] === "payday" ? "payday-event" : ""} ${e.business_id === "biz-chiomas-fufu" ? "business-event" : ""} ${e.business_id === "ihnm" ? "ihnm-event" : ""} ${e["paid"] ? "paid-event" : ""}`}
        title={`${e.name} · ${dollars(num(e, "amount"))}`}
        onClick={() => {
          if (e["event"] === "bill" && !e["paid"] && window.confirm(`Mark ${e.name} as paid?`))
            void save(payBill(data, e.id));
        }}
      >
        {e["paid"] ? <Check /> : null}
        {e.name} · {dollars(num(e, "amount"))}
      </Button>
    );
  }
  return (
    <>
      <PageHeading
        title="Your money calendar"
        subtitle="The dates that keep everything moving."
        action={<EditButton collection="bills" label="Add bill" />}
      />
      <EmptyWorkspace />
      <div className="calendar-toolbar">
        <h2>{start.toLocaleString("en-US", { month: "long", year: "numeric" })}</h2>
        <div className="calendar-controls">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous month"
            onClick={() => setOffset(offset - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setOffset(0)}>
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next month"
            onClick={() => setOffset(offset + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="calendar-legend">
        <span>
          <i className="legend-dot" />
          Personal bills
        </span>
        <span>
          <i className="legend-dot mint-dot" />
          Income
        </span>
        <span>
          <i className="legend-dot purple-dot" />
          Chioma's Fufu
        </span>
        <span>
          <i className="legend-dot amber-dot" />
          IHNM
        </span>
        <span>
          {events.length} upcoming dates ·{" "}
          {dollars(
            events
              .filter((e) => e["event"] === "bill" && !e["paid"])
              .reduce((v, e) => v + num(e, "amount"), 0),
          )}{" "}
          due
        </span>
      </div>
      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div className="weekday" key={day}>
            {day}
          </div>
        ))}
        {Array.from({ length: Math.ceil((before + days) / 7) * 7 }, (_, i) => {
          const day = i - before + 1;
          return (
            <div
              className={`calendar-cell ${day === 2 && offset === 0 ? "calendar-today" : ""}`}
              key={i}
            >
              {day > 0 && day <= days ? (
                <>
                  <span>{day}</span>
                  {perDay(day).map(eventButton)}
                </>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="calendar-list">
        {events.map((e) => (
          <article className="calendar-list-item" key={e.id}>
            <h3>
              {fmtDate(text(e, "date"))}
            </h3>
            {eventButton(e)}
            <small className="muted">
              {e.business_id
                ? data.businesses.find((b) => b.id === e.business_id)?.name
                : "Personal"}{" "}
              · {e["event"] === "payday" ? "Payday" : e["paid"] ? "Paid" : "Due"}
            </small>
          </article>
        ))}
        {!events.length ? <p className="empty-state">Nothing scheduled this month.</p> : null}
      </div>
    </>
  );
}
