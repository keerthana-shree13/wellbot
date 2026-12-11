import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, ShieldCheck, Stethoscope } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiPost } from "@/lib/api";
import type { AuthResponse } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Auth() {
  const isRegister = useLocation().pathname === "/register";
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const mutation = useMutation({
    mutationFn: () => apiPost<AuthResponse>(isRegister ? "/auth/register" : "/auth/login", isRegister ? { name, email, password } : { email, password }),
    onSuccess: () => { toast.success(isRegister ? "Your private WellBot space is ready" : "Welcome back"); navigate("/chat"); },
    onError: (error) => { toast.error(error instanceof Error ? error.message : "Unable to continue"); },
  });
  const submit = (event: FormEvent) => { event.preventDefault(); mutation.mutate(); };

  return <main className="grid min-h-svh bg-[#f8f9fa] text-[#0f2c59] dark:bg-[#0b192c] dark:text-white lg:grid-cols-[.85fr_1.15fr]">
    <section className="hidden flex-col justify-between bg-[#0f2c59] p-10 text-white lg:flex" data-testid="auth-brand-panel"><Link to="/" className="flex items-center gap-3" data-testid="auth-brand-link"><span className="flex size-11 items-center justify-center rounded-2xl bg-[#22b8cf] text-[#0f2c59]"><Stethoscope size={22} /></span><span><strong className="block font-heading text-lg">WellBot</strong><span className="text-[10px] uppercase tracking-[0.18em] text-white/55">Medical Guidance. Human Care.</span></span></Link><div className="max-w-sm"><h1 className="font-heading text-4xl font-extrabold leading-tight">Health questions deserve thoughtful answers.</h1><p className="mt-5 text-sm leading-7 text-white/65">Making health information easier to understand, one question at a time.</p></div><p className="text-xs text-white/40">WellBot provides general medical information, not diagnosis or treatment.</p></section>
    <section className="flex items-center justify-center p-6 sm:p-10" data-testid="auth-form-section"><div className="w-full max-w-md"><Link to="/" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#0f766e]" data-testid="auth-back-link"><ArrowLeft size={16} /> Back to home</Link><div className="mb-9"><span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-[#0f766e] text-white lg:hidden"><Stethoscope size={22} /></span><p className="mb-2 text-sm font-bold uppercase tracking-wider text-[#0f766e]" data-testid="auth-eyebrow">{isRegister ? "Let's Begin" : "Welcome back"}</p><h2 className="font-heading text-3xl font-extrabold tracking-tight" data-testid="auth-heading">{isRegister ? "Create your WellBot space" : "Sign in to WellBot"}</h2><p className="mt-3 text-sm leading-6 text-slate-500" data-testid="auth-description">{isRegister ? "Your health conversations stay connected to your account." : "Pick up where your health questions left off."}</p></div><form onSubmit={submit} className="space-y-4" data-testid="auth-form">{isRegister && <label className="block text-sm font-semibold">Name<Input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="How should WellBot address you?" className="mt-2 h-12 rounded-xl" data-testid="auth-name-input" /></label>}<label className="block text-sm font-semibold">Email<Input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-2 h-12 rounded-xl" data-testid="auth-email-input" /></label><label className="block text-sm font-semibold">Password<div className="relative mt-2"><Input required minLength={isRegister ? 8 : 1} type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isRegister ? "At least 8 characters" : "Your password"} className="h-12 rounded-xl pr-12" data-testid="auth-password-input" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-slate-400 hover:text-[#0f766e]" data-testid="auth-password-visibility-button" aria-label="Toggle password visibility">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>{!isRegister && <div className="flex justify-end"><button type="button" className="text-xs font-bold text-[#0f766e] hover:underline" data-testid="auth-forgot-password-button" onClick={() => toast.info("Password recovery can be connected to your email provider next.")}>Forgot password?</button></div>}<Button type="submit" disabled={mutation.isPending} className="mt-3 h-12 w-full rounded-xl bg-[#0f766e] text-white hover:bg-[#0f2c59]" data-testid="auth-submit-button">{mutation.isPending ? "Creating your space…" : isRegister ? "Create wellbot account" : "Sign in"}</Button></form><p className="mt-6 text-center text-sm text-slate-500" data-testid="auth-switch-prompt">{isRegister ? "Already have an account?" : "New to WellBot?"} <Link to={isRegister ? "/login" : "/register"} className="font-bold text-[#0f766e] hover:underline" data-testid="auth-switch-link">{isRegister ? "Sign in" : "Create one"}</Link></p></div></section>
  </main>;
}
