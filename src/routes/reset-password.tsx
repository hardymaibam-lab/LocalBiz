import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/localbiz/shared";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "Reset your LocalBiz password" },
    { name: "description", content: "Choose a new password for your LocalBiz account." },
    { property: "og:title", content: "Reset your LocalBiz password" },
    { property: "og:description", content: "Set a new password for your LocalBiz account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [recoveryAvailable, setRecoveryAvailable] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    setRecoveryAvailable(fragment.get("type") === "recovery");
  }, []);
  const save = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    if (!recoveryAvailable) {
      setBusy(false);
      setError("Open the password reset link from your email to choose a new password.");
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) { setError("The password could not be changed. Open a fresh reset link and try again."); return; }
    toast.success("Your password has been updated.");
    void navigate({ to: "/login" });
  };
  return <main className="grid min-h-screen place-items-center px-5 py-12"><form onSubmit={save} className="w-full max-w-sm space-y-5"><Logo /><div><h1 className="mt-8 text-2xl font-semibold">Choose a new password</h1><p className="mt-2 text-sm text-muted-foreground">Use at least eight characters.</p></div>{recoveryAvailable ? <div className="grid gap-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" minLength={8} required autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></div> : <p className="text-sm text-muted-foreground">Open the password reset link sent to your email to continue.</p>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{recoveryAvailable && <Button type="submit" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</Button>}<p className="text-center text-sm"><Link to="/login" className="text-primary">Back to log in</Link></p></form></main>;
}