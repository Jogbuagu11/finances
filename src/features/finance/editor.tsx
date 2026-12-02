import { useState } from "react";
import { Plus, Pencil, Archive, Trash2, ArrowUp, ArrowDown, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useFinance } from "./context";
import { dollars, text, fmtDate, type Collection, type Entry } from "./model";
import { toast } from "sonner";
export const labels: Record<string, string> = {
  amount: "Amount",
  balance: "Balance",
  budget: "Monthly budget",
  target: "Target amount",
  business_id: "Business",
  date: "Date",
  frequency: "Frequency",
  apr: "APR (%)",
  limit: "Credit limit",
  minimum: "Minimum payment",
  payment: "Plan payment",
  fee: "Monthly fee",
  contribution: "Monthly contribution",
  daily_sales: "Daily sales",
  growth: "Monthly growth (%)",
  days: "Days open / week",
  hours: "Hours open / day",
  ticket: "Average ticket",
  food: "Food & packaging (%)",
  delivery: "Delivery app fee (%)",
  processing: "Processing fee (%)",
  owner_pay: "Owner pay / month",
  wage: "Hourly wage",
  payroll_tax: "Payroll tax (%)",
  threshold: "Sales / day threshold",
  week: "Starting week",
  source_id: "Linked savings account",
  scenario_id: "Active scenario",
  debt_id: "Linked debt",
  expense_id: "Linked expense",
  type: "Fixed / variable",
  kind: "Goal type",
  color: "Color",
  icon: "Icon",
  month: "Month number",
  category: "Category",
  schedule: "Schedule",
  paid: "Paid",
  recurring: "Recurring",
  notes: "Notes",
  repaid: "Repaid to owner",
  overhead: "Monthly overhead",
  startup: "Startup costs",
  sales: "Sales ($)",
  orders: "Orders",
  revenue: "Revenue",
  food_fees: "Food & packaging",
  delivery_fees: "Delivery app fees",
  processing_fees: "Processing fees",
  fixed_overhead: "Fixed overhead",
  labor: "Labor",
  debt_payment: "Debt payment",
  owner_repayment: "Owner repayment",
};
export const templates: Record<Collection, Entry> = {
  accounts: { id: "", name: "", balance: 0 },
  income_streams: { id: "", name: "", amount: 0, frequency: "Monthly", date: "2026-12-15" },
  expenses: {
    id: "",
    name: "",
    amount: 0,
    budget: 0,
    category: "Home",
    type: "Variable",
    recurring: true,
  },
  categories: { id: "", name: "", color: "pink", icon: "Home" },
  debts: {
    id: "",
    name: "",
    balance: 0,
    limit: 0,
    apr: 0,
    minimum: 0,
    payment: 0,
    fee: 0,
    business_id: "",
  },
  debt_payments: { id: "", name: "", amount: 0, debt_id: "", date: "2026-12-01" },
  savings_accounts: { id: "", name: "", balance: 0, target: 0, contribution: 0 },
  goals: {
    id: "",
    name: "",
    target: 0,
    balance: 0,
    date: "2027-12-01",
    kind: "Savings",
    source_id: "",
    business_id: "",
  },
  bills: {
    id: "",
    name: "",
    amount: 0,
    date: "2026-12-01",
    business_id: "",
    debt_id: "",
    expense_id: "",
    paid: false,
  },
  businesses: {
    id: "",
    name: "",
    date: "2026-12-01",
    status: "Planning",
    scenario_id: "",
    notes: "",
    startup: [],
  },
  business_scenarios: {
    id: "",
    name: "",
    business_id: "",
    daily_sales: 500,
    growth: 0,
    owner_pay: 1000,
    owner_repayment: 0,
  },
  business_months: { id: "", name: "", business_id: "", month: 1, daily_sales: 500 },
  business_assumptions: {
    id: "",
    name: "Operating assumptions",
    business_id: "",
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
    overhead: [],
  },
  hires: {
    id: "",
    name: "",
    business_id: "",
    threshold: 700,
    hours: 20,
    wage: 15,
    week: 5,
    schedule: "",
  },
  business_daily_sales: {
    id: "",
    name: "",
    business_id: "",
    date: new Date().toISOString().slice(0, 10),
    sales: 0,
    orders: 0,
    notes: "",
  },
  business_actuals: {
    id: "",
    name: "",
    business_id: "",
    month: 1,
    revenue: 0,
    food_fees: 0,
    delivery_fees: 0,
    processing_fees: 0,
    fixed_overhead: 0,
    labor: 0,
    debt_payment: 0,
    owner_repayment: 0,
  },
};
export function EditButton({
  collection,
  entry,
  label,
  defaults = {},
}: {
  collection: Collection;
  entry?: Entry;
  label?: string;
  defaults?: Partial<Entry>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={entry ? "ghost" : "outline"}
        size={label ? "sm" : "icon"}
        title={entry ? `Edit ${entry.name}` : `Add ${collection.replaceAll("_", " ")}`}
        aria-label={entry ? `Edit ${entry.name}` : `Add ${collection.replaceAll("_", " ")}`}
        onClick={() => setOpen(true)}
      >
        {entry ? <Pencil /> : <Plus />}
        {label}
      </Button>
      {open ? (
        <Editor
          collection={collection}
          {...(entry ? { entry } : {})}
          defaults={defaults}
          close={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
function Editor({
  collection,
  entry,
  defaults,
  close,
}: {
  collection: Collection;
  entry?: Entry;
  defaults: Partial<Entry>;
  close: () => void;
}) {
  const { data, upsert, saving } = useFinance();
  const [form, setForm] = useState<Entry>({
    ...templates[collection],
    ...defaults,
    ...entry,
    id: entry?.id ?? crypto.randomUUID(),
  });
  const [nested, setNested] = useState<Record<string, string>>({});
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Give this item a name.");
      return;
    }
    try {
      const next = { ...form };
      for (const [k, v] of Object.entries(nested)) next[k] = JSON.parse(v);
      await upsert(collection, next);
      close();
    } catch (error) {
      if (error instanceof SyntaxError)
        toast.error("Check the nested data: it must be valid JSON.");
    }
  }
  function options(key: string): { value: string; name: string }[] | undefined {
    const source =
      key === "business_id"
        ? data.businesses
        : key === "debt_id"
          ? data.debts
          : key === "source_id"
            ? data.savings_accounts
            : key === "scenario_id"
              ? data.business_scenarios
              : key === "expense_id"
                ? data.expenses
                : key === "category"
                  ? data.categories
                  : undefined;
    if (source)
      return [
        { value: "", name: key === "business_id" ? "Personal / none" : "None" },
        ...source.map((e) => ({ value: e.id, name: e.name })),
      ];
    const values =
      key === "frequency"
        ? ["Monthly", "Weekly", "Biweekly"]
        : key === "type"
          ? ["Fixed", "Variable"]
          : key === "kind"
            ? ["Savings", "Payoff", "Revenue", "Custom"]
            : key === "status"
              ? ["Planning", "Open", "Paused", "Closed"]
              : key === "color"
                ? ["pink", "purple", "mint", "amber", "red"]
                : key === "icon"
                  ? ["Home", "Utensils", "Car", "ShoppingBag", "Heart", "Briefcase"]
                  : undefined;
    return values?.map((v) => ({ value: v, name: v }));
  }
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent className="editor-dialog">
        <DialogTitle>
          {entry ? "Edit" : "Add"} {collection.replaceAll("_", " ")}
        </DialogTitle>
        <DialogDescription>{entry?.name ?? "A new item in your finances"}</DialogDescription>
        <form onSubmit={submit}>
          <div className="editor-fields">
            {Object.entries(form)
              .filter(([k]) => !["id", "archived"].includes(k))
              .map(([k, v]) => {
                const opts = options(k);
                return (
                  <label key={k} className={Array.isArray(v) || k === "notes" ? "field-wide" : ""}>
                    <span>{k === "name" ? "Name" : (labels[k] ?? k.replaceAll("_", " "))}</span>
                    {typeof v === "boolean" ? (
                      <input
                        type="checkbox"
                        checked={v}
                        onChange={(e) => setForm({ ...form, [k]: e.target.checked })}
                      />
                    ) : Array.isArray(v) || typeof v === "object" ? (
                      <textarea
                        rows={5}
                        value={nested[k] ?? JSON.stringify(v, null, 2)}
                        onChange={(e) => setNested({ ...nested, [k]: e.target.value })}
                      />
                    ) : opts ? (
                      <select
                        value={String(v)}
                        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                      >
                        {opts.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    ) : k === "notes" ? (
                      <textarea
                        value={String(v ?? "")}
                        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                      />
                    ) : (
                      <input
                        required={k === "name"}
                        type={typeof v === "number" ? "number" : k === "date" ? "date" : "text"}
                        step="any"
                        value={String(v ?? "")}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [k]: typeof v === "number" ? Number(e.target.value) : e.target.value,
                          })
                        }
                      />
                    )}
                  </label>
                );
              })}
          </div>
          <div className="dialog-actions">
            <Button variant="outline" type="button" onClick={close}>
              Cancel
            </Button>
            <Button variant="wizard" disabled={saving} type="submit">
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function RecordActions({ collection, entry }: { collection: Collection; entry: Entry }) {
  const { data, save, remove, upsert } = useFinance();
  async function move(direction: number) {
    const list = [...data[collection]],
      i = list.findIndex((e) => e.id === entry.id),
      j = i + direction;
    const a = list[i],
      b = list[j];
    if (!a || !b) return;
    list[i] = b;
    list[j] = a;
    await save({ ...data, [collection]: list });
  }
  return (
    <div className="record-actions">
      <EditButton collection={collection} entry={entry} />
      <Button
        variant="ghost"
        size="icon"
        title="Move up"
        aria-label={`Move ${entry.name} up`}
        onClick={() => void move(-1)}
      >
        <ArrowUp />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Move down"
        aria-label={`Move ${entry.name} down`}
        onClick={() => void move(1)}
      >
        <ArrowDown />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title={entry.archived ? "Restore" : "Archive"}
        aria-label={`${entry.archived ? "Restore" : "Archive"} ${entry.name}`}
        onClick={() => void upsert(collection, { ...entry, archived: !entry.archived })}
      >
        {entry.archived ? <RotateCcw /> : <Archive />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Delete"
        aria-label={`Delete ${entry.name}`}
        onClick={() => {
          if (window.confirm(`Delete ${entry.name}? This cannot be undone.`))
            void remove(collection, entry.id);
        }}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
export function RecordManager() {
  const { data } = useFinance();
  const [collection, setCollection] = useState<Collection>("income_streams");
  return (
    <>
      <div className="section-toolbar">
        <select
          value={collection}
          aria-label="Record collection"
          onChange={(e) => setCollection(e.target.value as Collection)}
        >
          {Object.keys(templates).map((k) => (
            <option key={k} value={k}>
              {k.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <EditButton collection={collection} label="Add item" />
      </div>
      <div className="records-table">
        {data[collection].map((e) => (
          <div className={`record-row ${e.archived ? "archived" : ""}`} key={e.id}>
            <div>
              <strong>{e.name}</strong>
              <small>
                {e.archived
                  ? "Archived"
                  : (text(e, "date") ? fmtDate(text(e, "date")) : "") || text(e, "frequency") || text(e, "category") || "Active"}
              </small>
            </div>
            <span>
              {typeof e.amount === "number"
                ? dollars(e.amount)
                : typeof e.balance === "number"
                  ? dollars(e.balance)
                  : ""}
            </span>
            <RecordActions collection={collection} entry={e} />
          </div>
        ))}
        {data[collection].length === 0 ? <p className="empty-state">No items yet.</p> : null}
      </div>
    </>
  );
}
