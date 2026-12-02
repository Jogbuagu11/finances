export const collections = [
  "accounts",
  "income_streams",
  "expenses",
  "categories",
  "debts",
  "debt_payments",
  "savings_accounts",
  "goals",
  "bills",
  "businesses",
  "business_scenarios",
  "business_months",
  "business_assumptions",
  "hires",
  "business_daily_sales",
  "business_actuals",
] as const;
export type Collection = (typeof collections)[number];
export type Entry = {
  id: string;
  name: string;
  amount?: number;
  balance?: number;
  budget?: number;
  target?: number;
  business_id?: string;
  date?: string;
  archived?: boolean;
  [key: string]: unknown;
};
export type FinanceData = Record<Collection, Entry[]>;
export const dollars = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export const num = (e: Entry, k: string, fallback = 0) =>
  typeof e[k] === "number" ? e[k] : fallback;
export const text = (e: Entry, k: string, fallback = "") =>
  typeof e[k] === "string" ? e[k] : fallback;
export const active = (items: Entry[]) => items.filter((e) => !e.archived);
export const fmtDate = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  if (isNaN(d.getTime())) return iso;
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;
};
export const demo: FinanceData = {
  accounts: [{ id: "checking", name: "Everyday checking", balance: 4000 }],
  income_streams: [
    {
      id: "salary",
      name: "Day job",
      amount: 5000,
      frequency: "Monthly",
      date: "2026-12-15",
      category: "Salary",
    },
    {
      id: "side",
      name: "Freelance work",
      amount: 1000,
      frequency: "Monthly",
      date: "2026-12-20",
      category: "Side income",
    },
  ],
  expenses: [
    {
      id: "housing",
      name: "Housing",
      amount: 1500,
      budget: 1800,
      category: "Home",
      type: "Fixed",
      recurring: true,
    },
    {
      id: "food",
      name: "Food & groceries",
      amount: 600,
      budget: 700,
      category: "Food",
      type: "Variable",
      recurring: true,
    },
    {
      id: "transport",
      name: "Transport",
      amount: 300,
      budget: 400,
      category: "Travel",
      type: "Variable",
      recurring: true,
    },
    {
      id: "life",
      name: "Lifestyle",
      amount: 400,
      budget: 300,
      category: "Lifestyle",
      type: "Variable",
      recurring: false,
    },
    {
      id: "utilities",
      name: "Bills & utilities",
      amount: 200,
      budget: 300,
      category: "Home",
      type: "Fixed",
      recurring: true,
    },
  ],
  categories: [
    { id: "home", name: "Home", color: "purple", icon: "Home" },
    { id: "food", name: "Food", color: "pink", icon: "Utensils" },
    { id: "travel", name: "Travel", color: "mint", icon: "Car" },
    { id: "life", name: "Lifestyle", color: "amber", icon: "ShoppingBag" },
  ],
  debts: [
    {
      id: "card",
      name: "Everyday credit card",
      balance: 3000,
      limit: 10000,
      apr: 18,
      minimum: 100,
      payment: 400,
      fee: 0,
    },
    {
      id: "loan",
      name: "Personal loan",
      balance: 5000,
      apr: 8,
      minimum: 200,
      payment: 500,
      fee: 0,
    },
    {
      id: "bizloan",
      name: "Business startup loan",
      balance: 4000,
      apr: 10,
      minimum: 100,
      payment: 400,
      fee: 0,
      business_id: "fufu",
    },
  ],
  debt_payments: [],
  savings_accounts: [
    { id: "emergency", name: "Emergency fund", balance: 4000, target: 10000, contribution: 300 },
    { id: "travel", name: "Travel fund", balance: 1500, target: 3000, contribution: 200 },
    { id: "future", name: "Future me", balance: 3000, target: 10000, contribution: 300 },
  ],
  goals: [
    {
      id: "goal1",
      name: "Build my safety net",
      target: 10000,
      balance: 4000,
      date: "2027-12-01",
      kind: "Savings",
      source_id: "emergency",
    },
    {
      id: "goal2",
      name: "A little getaway",
      target: 3000,
      balance: 1500,
      date: "2027-06-01",
      kind: "Savings",
      source_id: "travel",
    },
    {
      id: "goal3",
      name: "Debt-free chapter",
      target: 12000,
      balance: 0,
      date: "2027-12-01",
      kind: "Payoff",
    },
  ],
  bills: [
    {
      id: "rent",
      name: "Rent",
      amount: 1500,
      date: "2026-12-05",
      category: "Home",
      expense_id: "housing",
      paid: false,
    },
    {
      id: "internet",
      name: "Internet",
      amount: 100,
      date: "2026-12-10",
      category: "Home",
      expense_id: "utilities",
      paid: false,
    },
    {
      id: "creditbill",
      name: "Credit card payment",
      amount: 400,
      date: "2026-12-12",
      debt_id: "card",
      paid: false,
    },
    {
      id: "insurance",
      name: "Business insurance",
      amount: 100,
      date: "2026-12-18",
      business_id: "fufu",
      paid: false,
    },
  ],
  businesses: [
    {
      id: "fufu",
      name: "Chioma's Fufu",
      date: "2026-12-01",
      status: "Open",
      scenario_id: "scenario-a",
      notes: "A fresh start. Keep it simple, grow steadily.",
      startup: [
        {
          name: "Kitchen equipment",
          amount: 2000,
          date: "2026-12-01",
          paid_from: "Personal",
          repaid: false,
        },
        {
          name: "Opening inventory",
          amount: 1000,
          date: "2026-12-01",
          paid_from: "Business",
          repaid: false,
        },
      ],
    },
  ],
  business_scenarios: [
    { id: "scenario-a", name: "Steady start", business_id: "fufu", daily_sales: 500, growth: 0 },
    { id: "scenario-b", name: "Room to grow", business_id: "fufu", daily_sales: 700, growth: 5 },
  ],
  business_months: [],
  business_assumptions: [
    {
      id: "assumptions-fufu",
      name: "Operating assumptions",
      business_id: "fufu",
      days: 5,
      hours: 8,
      ticket: 20,
      food: 30,
      delivery: 5,
      processing: 3,
      owner_pay: 1000,
      owner_repayment: 0,
      wage: 15,
      payroll_tax: 10,
      overhead: [
        { name: "Rent & license", amount: 1000, start_month: 1, end_month: 12 },
        { name: "Utilities", amount: 200, start_month: 1, end_month: 12 },
        { name: "Insurance", amount: 100, start_month: 1, end_month: 12 },
        { name: "Supplies", amount: 100, start_month: 1, end_month: 12 },
        { name: "Phone & apps", amount: 100, start_month: 1, end_month: 12 },
      ],
    },
  ],
  hires: [
    {
      id: "hire1",
      name: "Kitchen assistant",
      business_id: "fufu",
      threshold: 700,
      hours: 20,
      wage: 15,
      week: 5,
      schedule: "Weekday lunch service",
    },
  ],
  business_daily_sales: [],
  business_actuals: [],
};
export function businessProjection(data: FinanceData, business: Entry, scenarioId?: string) {
  const a = data.business_assumptions.find((e) => e.business_id === business.id) ?? {
    id: "a",
    name: "Assumptions",
  };
  const s = data.business_scenarios.find(
    (e) => e.id === (scenarioId ?? text(business, "scenario_id")),
  ) ??
    data.business_scenarios.find((e) => e.business_id === business.id) ?? {
      id: "s",
      name: "Scenario",
      daily_sales: 500,
    };
  const overhead = Array.isArray(a["overhead"]) ? (a["overhead"] as Entry[]) : [];
  const debtPlan = payoffSchedule({
    ...data,
    debts: active(data.debts).filter((e) => e.business_id === business.id),
  });
  const margin = 1 - (num(a, "food", 30) + num(a, "delivery", 5) + num(a, "processing", 3)) / 100;
  const days = (num(a, "days", 5) * 52) / 12;
  const months = Array.from({ length: 13 }, (_, i) => {
    const date = new Date(`${text(business, "date", "2026-12-01")}T12:00:00`);
    date.setMonth(date.getMonth() + i);
    const override = data.business_months.find(
      (e) => e.business_id === business.id && num(e, "month") === i + 1,
    );
    const sales = override
      ? num(override, "daily_sales", num(s, "daily_sales", 500))
      : num(s, "daily_sales", 500) * (1 + num(s, "growth") / 100) ** i;
    const revenue = sales * days;
    const fixed = overhead
      .filter((e) => num(e, "start_month", 1) <= i + 1 && num(e, "end_month", 12) >= i + 1)
      .reduce((v, e) => v + num(e, "amount"), 0);
    const labor = active(data.hires)
      .filter((e) => e.business_id === business.id && sales >= num(e, "threshold"))
      .reduce(
        (v, e) =>
          v +
          ((num(e, "hours") * num(e, "wage", num(a, "wage", 15)) * 52) / 12) *
            (1 + num(a, "payroll_tax", 10) / 100),
        0,
      );
    const owner = num(s, "owner_pay", num(a, "owner_pay", 1000)),
      repayment = num(s, "owner_repayment", num(a, "owner_repayment"));
    const debt = debtPlan.rows[i]?.payments ?? 0;
    const net = revenue * margin - fixed - labor - owner;
    return {
      month: date.toLocaleString("en-US", { month: "short" }),
      date: fmtDate(date.toISOString().slice(0, 10)),
      sales,
      revenue,
      costs: revenue * (1 - margin),
      fixed,
      labor,
      net,
      debt,
      owner,
      repayment,
      after: net - debt - repayment,
    };
  });
  const first = months[0];
  return {
    months,
    margin,
    days,
    scenario: s,
    assumptions: a,
    breakEven: first && margin > 0 ? (first.fixed + first.labor + first.owner) / margin / days : 0,
    breakEvenAfter:
      first && margin > 0
        ? (first.fixed + first.labor + first.owner + first.debt + first.repayment) / margin / days
        : 0,
  };
}
export function debtBalance(data: FinanceData, debt: Entry) {
  return Math.max(
    0,
    num(debt, "balance") -
      data.debt_payments
        .filter((p) => p["debt_id"] === debt.id)
        .reduce((v, p) => v + num(p, "amount"), 0),
  );
}
export function payoffSchedule(data: FinanceData, method = "avalanche", extra = 0) {
  const debts = active(data.debts).map((e) => ({ ...e, balance: debtBalance(data, e) }));
  if (method === "avalanche") debts.sort((a, b) => num(b, "apr") - num(a, "apr"));
  if (method === "snowball") debts.sort((a, b) => num(a, "balance") - num(b, "balance"));
  const balances = new Map(debts.map((d) => [d.id, num(d, "balance")]));
  let totalInterest = 0,
    totalFees = 0;
  const rows = Array.from({ length: 13 }, (_, i) => {
    const date = new Date("2026-12-01T12:00:00");
    date.setMonth(date.getMonth() + i);
    let extraLeft = extra;
    const row: {
      month: string;
      balance: number;
      payments: number;
      interest: number;
      fees: number;
      [key: string]: number | string;
    } = {
      month: date.toLocaleString("en-US", { month: "short" }),
      balance: 0,
      payments: 0,
      interest: 0,
      fees: 0,
    };
    debts.forEach((d) => {
      const balance = balances.get(d.id) ?? 0;
      const interest = (balance * num(d, "apr")) / 1200;
      const fee = balance > 0 ? num(d, "fee") : 0;
      let payment = Math.min(balance + interest + fee, num(d, "payment", num(d, "minimum")));
      if (balance > 0 && extraLeft > 0) {
        const added = Math.min(extraLeft, balance + interest + fee - payment);
        payment += added;
        extraLeft -= added;
      }
      const next = Math.max(0, balance + interest + fee - payment);
      balances.set(d.id, next);
      row[d.id] = next;
      row[`${d.id}_payment`] = payment;
      row.balance += next;
      row.payments += payment;
      row.interest += interest;
      row.fees += fee;
    });
    totalInterest += row.interest;
    totalFees += row.fees;
    return row;
  });
  return {
    rows,
    totalInterest,
    totalFees,
    debts,
    debtFree: (() => {
      const index = rows.findIndex((r) => r.balance < 1);
      if (index < 0) return "Beyond 13 months";
      const date = new Date(2026, 11 + index, 1);
      return date.toLocaleString("en-US", { month: "short", year: "numeric" });
    })(),
  };
}
export function totals(data: FinanceData) {
  const owner = active(data.businesses).reduce((sum, b) => {
    const m = businessProjection(data, b).months[0];
    return sum + (m?.owner ?? 0) + (m?.repayment ?? 0);
  }, 0);
  const income =
    active(data.income_streams).reduce(
      (v, e) =>
        v +
        num(e, "amount") *
          (text(e, "frequency") === "Weekly"
            ? 52 / 12
            : text(e, "frequency") === "Biweekly"
              ? 26 / 12
              : 1),
      0,
    ) + owner;
  const expenses = active(data.expenses)
    .filter((e) => !e.business_id)
    .reduce((v, e) => v + num(e, "amount"), 0);
  const savings = active(data.savings_accounts).reduce((v, e) => v + num(e, "balance"), 0);
  const debt = active(data.debts).reduce((v, e) => v + debtBalance(data, e), 0);
  const limits = active(data.debts).reduce((v, e) => v + num(e, "limit"), 0);
  const creditBalance = active(data.debts)
    .filter((e) => num(e, "limit") > 0)
    .reduce((v, e) => v + debtBalance(data, e), 0);
  const contributions = active(data.savings_accounts).reduce(
    (v, e) => v + num(e, "contribution"),
    0,
  );
  const payments = active(data.debts)
    .filter((e) => !e.business_id)
    .reduce((v, e) => v + num(e, "payment"), 0);
  const cash = active(data.accounts).reduce((v, e) => v + num(e, "balance"), 0);
  return {
    income,
    expenses,
    left: income - expenses - contributions - payments,
    savings,
    debt,
    netWorth: cash + savings - debt,
    utilization: limits ? (creditBalance / limits) * 100 : 0,
    contributions,
    payments,
    cash,
    owner,
  };
}
export function cashFlow(data: FinanceData) {
  const t = totals(data);
  let cash = t.cash;
  const plan = payoffSchedule(data);
  return plan.rows.map((r, i) => {
    const owner = active(data.businesses).reduce((v, b) => {
      const m = businessProjection(data, b).months[i];
      return v + (m?.owner ?? 0) + (m?.repayment ?? 0);
    }, 0);
    const income = t.income - t.owner + owner;
    const payments = plan.debts
      .filter((d) => !d.business_id)
      .reduce((v, d) => v + Number(r[`${d.id}_payment`] ?? 0), 0);
    const out = t.expenses + t.contributions + payments;
    cash += income - out;
    return { month: r.month, income, out, cash };
  });
}
export function utilizationTone(value: number) {
  return value < 30 ? "pink" : value <= 70 ? "purple" : "red";
}
export function payBill(data: FinanceData, id: string): FinanceData {
  const bill = data.bills.find((e) => e.id === id);
  if (!bill || bill["paid"]) return data;
  const debtId = text(bill, "debt_id");
  return {
    ...data,
    bills: data.bills.map((e) => (e.id === id ? { ...e, paid: true } : e)),
    accounts: data.accounts.map((e, i) =>
      i === 0 ? { ...e, balance: num(e, "balance") - num(bill, "amount") } : e,
    ),
    debt_payments: debtId
      ? [
          ...data.debt_payments,
          {
            id: crypto.randomUUID(),
            name: bill.name,
            debt_id: debtId,
            amount: num(bill, "amount"),
            date: text(bill, "date"),
          },
        ]
      : data.debt_payments,
  };
}
export function validateBundle(value: unknown): FinanceData {
  if (!value || typeof value !== "object")
    throw new Error("Choose a valid Money Wizard JSON file.");
  const obj = value as Record<string, unknown>;
  const output = {} as FinanceData;
  collections.forEach((k) => {
    const rows = obj[k];
    if (!Array.isArray(rows)) throw new Error(`Missing collection: ${k}`);
    if (rows.length > 1000) throw new Error("Each collection supports up to 1,000 items.");
    const ids = new Set<string>();
    rows.forEach((e) => {
      if (
        !e ||
        typeof e !== "object" ||
        typeof e.id !== "string" ||
        !e.id ||
        typeof e.name !== "string" ||
        ids.has(e.id)
      )
        throw new Error(`Invalid or duplicate item in ${k}`);
      ids.add(e.id);
      Object.values(e).forEach((v) => {
        if (typeof v === "number" && !Number.isFinite(v))
          throw new Error("Numbers must be finite.");
      });
    });
    output[k] = rows;
  });
  return output;
}
