import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import {
  collections,
  demo,
  validateBundle,
  type FinanceData,
  type Collection,
  type Entry,
} from "./model";
const empty = (): FinanceData => ({
  accounts: [],
  income_streams: [],
  expenses: [],
  categories: [],
  debts: [],
  debt_payments: [],
  savings_accounts: [],
  goals: [],
  bills: [],
  businesses: [],
  business_scenarios: [],
  business_months: [],
  business_assumptions: [],
  hires: [],
  business_daily_sales: [],
  business_actuals: [],
});
export const defaultCards = [
  "cashflow",
  "income",
  "expenses",
  "savings",
  "month",
  "debts",
  "payoff",
];
type Layout = { order: string[]; hidden: string[] };
type State = {
  data: FinanceData;
  user: User | null;
  ready: boolean;
  loading: boolean;
  period: "Month" | "Year";
  setPeriod: (p: "Month" | "Year") => void;
  save: (d: FinanceData) => Promise<void>;
  upsert: (c: Collection, e: Entry) => Promise<void>;
  remove: (c: Collection, id: string) => Promise<void>;
  layout: Layout;
  setLayout: (l: Layout) => void;
  signOut: () => Promise<void>;
  saving: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
};
const Context = createContext<State | null>(null);
export function FinanceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null),
    [ready, setReady] = useState(false),
    [period, setPeriod] = useState<"Month" | "Year">("Month"),
    [demoData, setDemoData] = useState<FinanceData>(structuredClone(demo)),
    [saving, setSaving] = useState(false);
  const [layout, setLayoutState] = useState<Layout>({ order: defaultCards, hidden: [] });
  const [device, setDevice] = useState("web");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const saved = localStorage.getItem("money-wizard-theme");
    if (saved === "dark") setTheme("dark");
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);
  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("money-wizard-theme", next);
  }
  const queryClient = useQueryClient(),
    router = useRouter(),
    navigate = useNavigate();
  const lock = useRef(false);
  useEffect(() => {
    let alive = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (alive) {
        setUser(data.user);
        setReady(true);
      }
    });
    const { data: subscriber } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setUser(session?.user ?? null);
      setReady(true);
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => {
      alive = false;
      subscriber.subscription.unsubscribe();
    };
  }, [router, queryClient]);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setDevice(media.matches ? "mobile" : "web");
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const query = useQuery({
    queryKey: ["finances", user?.id],
    enabled: ready && Boolean(user),
    queryFn: async () => {
      if (!user) return empty();
      const rows = await Promise.all(
        collections.map(async (k) => {
          const { data, error } = await supabase
            .from(`mw_${k}` as any)
            .select("data")
            .eq("user_id", user.id)
            .order("position")
            .limit(1000);
          if (error) throw error;
          return [k, (data ?? []).map((r) => r.data)] as const;
        }),
      );
      return validateBundle(Object.fromEntries(rows));
    },
    retry: 1,
  });
  useEffect(() => {
    setLayoutState({ order: defaultCards, hidden: [] });
    if (!user) return;
    let valid = true;
    void supabase
      .from("mw_dashboard_layouts" as any)
      .select("data")
      .eq("user_id", user.id)
      .eq("device", device)
      .maybeSingle()
      .then(({ data }) => {
        if (valid && data?.data && typeof data.data === "object" && !Array.isArray(data.data)) {
          const o = data.data["order"],
            h = data.data["hidden"];
          if (Array.isArray(o) && Array.isArray(h))
            setLayoutState({
              order: o.filter((v): v is string => typeof v === "string"),
              hidden: h.filter((v): v is string => typeof v === "string"),
            });
        }
      });
    return () => {
      valid = false;
    };
  }, [user, device]);
  const data = user ? (query.data ?? empty()) : demoData;
  async function save(next: FinanceData) {
    if (lock.current) {
      toast.error("A save is already in progress. Please try again.");
      throw new Error("Save in progress");
    }
    validateBundle(next);
    if (!user) {
      setDemoData(next);
      toast.success("Updated placeholder data", {
        description: "Sign in to save your own finances.",
      });
      return;
    }
    lock.current = true;
    setSaving(true);
    try {
      const { error } = await supabase.rpc("replace_finance_bundle", {
        bundle: JSON.parse(JSON.stringify(next)) as Json,
      });
      if (error) throw error;
      queryClient.setQueryData(["finances", user.id], next);
      toast.success("Changes saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save. Please try again.");
      throw e;
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }
  async function upsert(c: Collection, e: Entry) {
    await save({
      ...data,
      [c]: data[c].some((v) => v.id === e.id)
        ? data[c].map((v) => (v.id === e.id ? e : v))
        : [...data[c], e],
    });
  }
  async function remove(c: Collection, id: string) {
    await save({ ...data, [c]: data[c].filter((e) => e.id !== id) });
  }
  function setLayout(l: Layout) {
    setLayoutState(l);
    if (user)
      void supabase
        .from("mw_dashboard_layouts" as any)
        .upsert({
          user_id: user.id,
          device,
          data: JSON.parse(JSON.stringify(l)) as NonNullable<Json>,
        })
        .then(({ error }) => {
          if (error) toast.error("Your layout could not be saved.");
        });
  }
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setDemoData(structuredClone(demo));
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <Context.Provider
      value={{
        data,
        user,
        ready,
        loading: Boolean(user) && query.isPending,
        period,
        setPeriod,
        save,
        upsert,
        remove,
        layout,
        setLayout,
        signOut,
        saving,
        theme,
        toggleTheme,
      }}
    >
      {query.error ? (
        <div className="connection-error">
          Your finances could not load. Please refresh and try again.
        </div>
      ) : null}
      {children}
    </Context.Provider>
  );
}
export function useFinance() {
  const state = useContext(Context);
  if (!state) throw new Error("FinanceProvider is required");
  return state;
}
