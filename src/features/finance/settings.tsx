import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Download,
  Upload,
  FileJson,
  ShieldCheck,
  LogOut,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useFinance } from "./context";
import { PageHeading } from "./shell";
import { RecordManager } from "./editor";
import { demo, collections, validateBundle } from "./model";
export function SettingsPage() {
  const { data, user, save, signOut, saving } = useFinance();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  function download(value: unknown, name: string) {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }
  async function load(file: File | undefined) {
    if (!file) return;
    try {
      const next = validateBundle(JSON.parse(await file.text()));
      if (
        window.confirm("Replace all current finance records with this file? Export a backup first.")
      )
        await save(next);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not import this file.");
    } finally {
      if (input.current) input.current.value = "";
    }
  }
  return (
    <>
      <PageHeading title="Settings & data" subtitle="Your space, your numbers, your way." />
      <section className="settings-section">
        <h2>Your data, all together</h2>
        <p>
          {user
            ? "A private backup of your whole financial picture."
            : "You’re exploring placeholder data. Sign in to save your own financial picture."}
        </p>
        <div className="data-actions">
          <Button variant="wizard" onClick={() => download(data, "money-wizard-backup.json")}>
            <Download />
            Export everything
          </Button>
          <Button variant="outline" disabled={saving} onClick={() => input.current?.click()}>
            <Upload />
            Import JSON
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (window.confirm("Replace your current records with fake placeholder data?"))
                void save(structuredClone(demo));
            }}
          >
            <Sparkles />
            Load placeholders
          </Button>
        </div>
        <input
          className="hidden"
          ref={input}
          type="file"
          accept="application/json,.json"
          onChange={(e) => void load(e.target.files?.[0])}
        />
        {error ? (
          <div role="alert" className="auth-error">
            {error}
          </div>
        ) : null}
        <Button
          variant="link"
          className="schema-download"
          onClick={() => download(demo, "money-wizard-import-template.json")}
        >
          <FileJson />
          Download import template
        </Button>
        <p className="settings-label">
          {collections.reduce((v, k) => v + data[k].length, 0)} records · 14 connected collections ·
          JSON format
        </p>
      </section>
      <section className="settings-section">
        <h2>Manage your records</h2>
        <p>Income, expenses, categories, debts and everything in between.</p>
        <RecordManager />
      </section>
      <section className="settings-section">
        <h2>Account & privacy</h2>
        <p>
          <ShieldCheck size={15} className="inline" /> Your saved finances are visible only to your
          signed-in account.
        </p>
        <div className="settings-account">
          <div>
            <strong>{user ? "Signed in" : "Placeholder workspace"}</strong>
            <small>
              {user
                ? "Email account · no profile data"
                : "Nothing in this preview is your real financial data."}
            </small>
          </div>
          {user ? (
            <Button variant="outline" onClick={() => void signOut()}>
              <LogOut />
              Sign out
            </Button>
          ) : (
            <Button variant="wizard" asChild>
              <Link to="/auth">
                Sign in <ArrowUpRight />
              </Link>
            </Button>
          )}
        </div>
      </section>
    </>
  );
}
