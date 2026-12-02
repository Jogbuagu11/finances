import type { ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Store,
  Flag,
  CalendarDays,
  SlidersHorizontal,
  WandSparkles,
  ShieldCheck,
  ArrowUpRight,
  LogOut,
  ChevronDown,
  Plus,
  Sparkles,
  Sun,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFinance } from "./context";
const nav = [
  { to: "/" as const, name: "Personal", icon: LayoutDashboard },
  { to: "/businesses" as const, name: "Businesses", icon: Store },
  { to: "/goals" as const, name: "Goals", icon: Flag },
  { to: "/calendar" as const, name: "Calendar", icon: CalendarDays },
  { to: "/settings" as const, name: "Settings & Data", icon: SlidersHorizontal },
];
export function AppShell({ children }: { children: ReactNode }) {
  const { user, signOut, theme, toggleTheme } = useFinance(),
    location = useLocation();
  if (["/auth", "/reset-password"].includes(location.pathname)) return <>{children}</>;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <WandSparkles />
          </div>
          <span>
            money<span className="brand-light">wizard</span>
            <small>YOUR FINANCE COMMAND CENTER</small>
          </span>
        </Link>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav className="side-nav">
          {nav.map((n) => (
            <Button
              key={n.to}
              variant="ghost"
              asChild
              className={`nav-item ${location.pathname === n.to ? "nav-selected" : ""}`}
            >
              <Link to={n.to}>
                <n.icon />
                <span>{n.name}</span>
                {n.to === "/businesses" ? <span className="nav-count">1</span> : null}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-business">
          <span>MY BUSINESSES</span>
          <Link to="/businesses">
            <span className="business-mini">CF</span>Chioma’s Fufu
            <span className="status-dot" />
          </Link>
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Sparkles />
            <p>
              A brighter financial future.<small>One good decision at a time.</small>
            </p>
          </div>
          <div className="privacy">
            <ShieldCheck /> Private by design
          </div>
          <div className="account-area">
            <div className="avatar">{user ? "ME" : "MW"}</div>
            <div>
              <strong>{user ? "My account" : "My workspace"}</strong>
              <small>{user ? "Personal account" : "Placeholder preview"}</small>
            </div>
            {user ? (
              <Button
                variant="ghost"
                size="icon"
                title="Sign out"
                aria-label="Sign out"
                onClick={() => void signOut()}
              >
                <LogOut />
              </Button>
            ) : (
              <Button variant="ghost" size="icon" asChild title="Sign in">
                <Link to="/auth" aria-label="Sign in">
                  <ArrowUpRight />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>My workspace</span>
            <span>/</span>
            <strong>{nav.find((n) => n.to === location.pathname)?.name ?? "Personal"}</strong>
          </div>
          <div className="topbar-actions">
            <Button
              variant="ghost"
              size="icon"
              title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              onClick={toggleTheme}
            >
              {theme === "light" ? <Moon /> : <Sun />}
            </Button>
            <span className="preview-label">
              <span className="status-dot" />
              {user ? "Private workspace" : "Placeholder data"}
            </span>
            {user ? (
              <span className="top-avatar">ME</span>
            ) : (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth">
                  Sign in <ArrowUpRight />
                </Link>
              </Button>
            )}
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="page-footer">
          <span>
            <ShieldCheck /> Your money. Your businesses. Your future.
          </span>
          <span>
            Money Wizard <span className="footer-star">✧</span>
          </span>
        </footer>
      </div>
      <nav className="mobile-nav">
        {nav.map((n) => (
          <Button
            key={n.to}
            asChild
            variant="ghost"
            className={location.pathname === n.to ? "mobile-selected" : ""}
          >
            <Link to={n.to}>
              <n.icon />
              <span>{n.name === "Settings & Data" ? "Settings" : n.name}</span>
            </Link>
          </Button>
        ))}
      </nav>
    </div>
  );
}
export function PageHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  const { period, setPeriod } = useFinance();
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span className="status-dot" /> YOUR FINANCIAL PICTURE
        </div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="heading-controls">
        <Link to="/calendar" className="month-selector">
          <CalendarDays />
          December 2026
          <ChevronDown />
        </Link>
        <div className="period-toggle">
          {(["Month", "Year"] as const).map((p) => (
            <Button
              size="sm"
              variant="ghost"
              key={p}
              className={period === p ? "period-active" : ""}
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
        {action}
      </div>
    </div>
  );
}
export function EmptyWorkspace() {
  const { user, data, save } = useFinance();
  if (!user || data.accounts.length + data.businesses.length + data.income_streams.length > 0)
    return null;
  return (
    <div className="empty-workspace">
      <Sparkles />
      <div>
        <strong>Your fresh start</strong>
        <p>Add your first item, import your finances, or start with placeholder data.</p>
      </div>
      <Button
        variant="wizard"
        onClick={() => {
          void import("./model").then((m) => save(structuredClone(m.demo)));
        }}
      >
        <Plus />
        Load placeholders
      </Button>
    </div>
  );
}
