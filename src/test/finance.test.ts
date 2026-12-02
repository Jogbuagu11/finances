import { describe, it, expect } from "vitest";
import {
  demo,
  totals,
  debtBalance,
  payoffSchedule,
  businessProjection,
  utilizationTone,
  payBill,
  validateBundle,
} from "@/features/finance/model";
describe("Connected Money Wizard finances", () => {
  it("includes business owner pay automatically in personal income", () => {
    expect(totals(demo).income).toBe(7000);
  });
  it("includes business debts in personal total debt", () => {
    expect(totals(demo).debt).toBe(12000);
  });
  it("deducts debt payments once from debt and updates net worth", () => {
    const next = payBill(structuredClone(demo), "creditbill");
    const card = next.debts.find((d) => d.id === "card");
    expect(card && debtBalance(next, card)).toBe(2600);
    expect(totals(next).debt).toBe(11600);
    expect(totals(next).cash).toBe(3600);
    expect(totals(next).netWorth).toBe(totals(demo).netWorth);
  });
  it("cannot count a paid bill twice", () => {
    const once = payBill(structuredClone(demo), "creditbill");
    const twice = payBill(once, "creditbill");
    expect(twice.debt_payments).toHaveLength(1);
    expect(totals(twice).cash).toBe(3600);
  });
  it("uses pink below 30%, purple from 30 to 70%, and red over 70%", () => {
    expect(utilizationTone(29)).toBe("pink");
    expect(utilizationTone(30)).toBe("purple");
    expect(utilizationTone(70)).toBe("purple");
    expect(utilizationTone(71)).toBe("red");
  });
  it("creates a 13-month payoff schedule with interest and nonnegative balances", () => {
    const plan = payoffSchedule(demo);
    expect(plan.rows).toHaveLength(13);
    expect(plan.rows[0]?.interest).toBeCloseTo(111.6666667);
    expect(plan.rows.every((r) => r.balance >= 0)).toBe(true);
  });
  it("applies highest-interest, smallest-balance and custom ordering", () => {
    expect(payoffSchedule(demo, "avalanche").debts.map((d) => d.id)).toEqual([
      "card",
      "bizloan",
      "loan",
    ]);
    expect(payoffSchedule(demo, "snowball").debts.map((d) => d.id)).toEqual([
      "card",
      "bizloan",
      "loan",
    ]);
    expect(payoffSchedule(demo, "custom").debts.map((d) => d.id)).toEqual([
      "card",
      "loan",
      "bizloan",
    ]);
  });
  it("recalculates personal projections after scenario owner pay changes", () => {
    const next = structuredClone(demo);
    const s = next.business_scenarios[1],
      b = next.businesses[0];
    if (!s || !b) throw new Error("Missing fixture");
    s["owner_pay"] = 2000;
    b["scenario_id"] = s.id;
    expect(totals(next).income).toBe(8000);
    expect(businessProjection(next, b).months[0]?.owner).toBe(2000);
  });
  it("calculates gross margin automatically from all percentage fees", () => {
    const b = demo.businesses[0];
    if (!b) throw new Error("Missing fixture");
    expect(businessProjection(demo, b).margin).toBeCloseTo(0.62);
  });
  it("supports overhead that changes by month", () => {
    const next = structuredClone(demo),
      a = next.business_assumptions[0],
      b = next.businesses[0];
    if (!a || !b) throw new Error("Missing fixture");
    a["overhead"] = [{ name: "Rent", amount: 1000, start_month: 2, end_month: 6 }];
    const months = businessProjection(next, b).months;
    expect(months[0]?.fixed).toBe(0);
    expect(months[1]?.fixed).toBe(1000);
    expect(months[6]?.fixed).toBe(0);
  });
  it("imports every finance collection and rejects malformed or duplicate records", () => {
    expect(validateBundle(JSON.parse(JSON.stringify(demo)))).toEqual(demo);
    expect(() => validateBundle({ accounts: [] })).toThrow();
    expect(() =>
      validateBundle({
        ...demo,
        accounts: [
          { id: "a", name: "One" },
          { id: "a", name: "Two" },
        ],
      }),
    ).toThrow();
  });
});
