import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { WandSparkles, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useFinance } from "./context";
export function AuthPage() {
  const { user, ready } = useFinance();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin"),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  useEffect(() => {
    if (ready && user) void navigate({ to: "/" });
  }, [ready, user, navigate]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSuccess("Check your email for a password reset link.");
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setSuccess("Check your email to confirm your account. You can sign in after confirmation.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/" });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <Link to="/" className="brand auth-brand">
        <div className="brand-mark">
          <WandSparkles />
        </div>
        <span>
          money<span className="brand-light">wizard</span>
        </span>
      </Link>
      <div className="auth-panel">
        <h1>
          {mode === "signup"
            ? "Your next chapter"
            : mode === "forgot"
              ? "A fresh password"
              : "Welcome back"}
        </h1>
        <p>
          {mode === "signup"
            ? "Make a little space for your financial future."
            : mode === "forgot"
              ? "We’ll send a secure link to your inbox."
              : "Your finances, right where you left them."}
        </p>
        <form onSubmit={submit}>
          <label>
            <span>Email address</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {mode !== "forgot" ? (
            <label>
              <span>Password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          ) : null}
          <Button variant="wizard" type="submit" disabled={busy}>
            {busy
              ? "One moment…"
              : mode === "signup"
                ? "Create account"
                : mode === "forgot"
                  ? "Send reset link"
                  : "Sign in"}
          </Button>
        </form>
        {error ? (
          <div className="auth-error" role="alert">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="auth-success" role="status">
            {success}
          </div>
        ) : null}
        <div className="auth-options">
          <Button
            variant="link"
            onClick={() => {
              setMode(mode === "signup" ? "signin" : "signup");
              setError("");
              setSuccess("");
            }}
          >
            {mode === "signup" ? "Already have an account?" : "Create an account"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setMode(mode === "forgot" ? "signin" : "forgot");
              setError("");
              setSuccess("");
            }}
          >
            {mode === "forgot" ? "Back to sign in" : "Forgot password?"}
          </Button>
        </div>
        <div className="auth-privacy">
          <ShieldCheck />
          Your financial world stays private.
        </div>
      </div>
      <Link to="/" className="back-demo">
        <ArrowLeft />
        Back to placeholder preview
      </Link>
    </div>
  );
}
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [valid, setValid] = useState(false),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const recovery = params.get("type") === "recovery";
    if (recovery) sessionStorage.setItem("mw-password-recovery", "true");
    void supabase.auth
      .getUser()
      .then(({ data }) =>
        setValid(
          Boolean(data.user) &&
            (recovery || sessionStorage.getItem("mw-password-recovery") === "true"),
        ),
      );
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Your passwords don’t match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    sessionStorage.removeItem("mw-password-recovery");
    setDone(true);
  }
  return (
    <div className="auth-page">
      <div className="auth-panel">
        <h1>Reset your password</h1>
        {done ? (
          <>
            <div className="auth-success">Your password has been updated.</div>
            <Button
              variant="wizard"
              className="mt-5 w-full"
              onClick={() => void navigate({ to: "/" })}
            >
              Go to my finances
            </Button>
          </>
        ) : valid ? (
          <form onSubmit={submit}>
            <label>
              <span>New password</span>
              <input
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <label>
              <span>Confirm password</span>
              <input
                type="password"
                minLength={8}
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </label>
            <Button variant="wizard" disabled={busy}>
              Update password
            </Button>
          </form>
        ) : (
          <p>Open the password reset link from your email to continue.</p>
        )}
        {error ? <div className="auth-error">{error}</div> : null}
        <Link to="/auth" className="back-demo">
          <ArrowLeft />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
