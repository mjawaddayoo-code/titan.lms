import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Eye, EyeOff, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import ThemeToggle from '../../components/common/ThemeToggle.jsx';
import Logo from '../../components/common/Logo.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function Login() {
  const { login, isAuthenticated, role, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!authLoading && isAuthenticated) {
    const dest = user?.mustChangePassword ? '/force-password-change' : (location.state?.from?.pathname || `/${role}/dashboard`);
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(null); setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      navigate(loggedInUser.mustChangePassword ? '/force-password-change' : `/${loggedInUser.role}/dashboard`, { replace: true });
    } catch (err) { setError(err.message || 'Invalid email or password'); }
    finally { setSubmitting(false); }
  };

  return <main className="relative min-h-screen overflow-hidden bg-[#f7f5ef] px-4 py-8 text-slate-900 sm:px-6 lg:flex lg:items-center lg:justify-center lg:py-12">
    <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-[#e8d4a6]/35 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-[#dbe2f2]/70 blur-3xl" />
    <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-[0_28px_90px_rgba(21,35,82,0.13)] lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-[#152352] p-8 text-white sm:p-10 lg:min-h-[640px] lg:p-12">
        <div className="absolute -right-20 top-20 h-64 w-64 rounded-full border border-white/10"/><div className="absolute -right-10 top-32 h-44 w-44 rounded-full border border-[#c9a15a]/40"/><div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#c9a15a]/10 blur-2xl"/>
        <div className="relative"><div className="inline-flex rounded-2xl bg-white p-3 shadow-lg"><Logo size={42} /></div><div className="mt-12 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.15em] text-[#ead8ae]"><Sparkles size={14}/> Titan Learning Portal</div><h1 className="mt-5 max-w-md text-3xl font-black leading-tight tracking-tight sm:text-4xl">Your skills. Your future. Your next step.</h1><p className="mt-4 max-w-md text-sm leading-7 text-slate-200">Sign in to continue your learning journey, manage your courses, and stay connected with Titan Training Center.</p></div>
        <div className="relative mt-10 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4"><GraduationCap className="text-[#d7b46c]" size={22}/><p className="mt-3 text-sm font-bold">Practical learning</p><p className="mt-1 text-xs leading-5 text-slate-300">Skills built for real opportunities</p></div><div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4"><ShieldCheck className="text-[#d7b46c]" size={22}/><p className="mt-3 text-sm font-bold">One secure portal</p><p className="mt-1 text-xs leading-5 text-slate-300">Your learning in one place</p></div></div>
      </aside>
      <section className="flex items-center p-6 sm:p-10 lg:p-12"><div className="mx-auto w-full max-w-md"><div className="mb-6 flex items-center justify-between"><Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#152352]"><ArrowLeft size={16}/> Back to Home</Link><ThemeToggle /></div><div className="mb-8"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#a47b2d]">Welcome to Titan</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[#152352]">Welcome back</h2><p className="mt-2 text-sm leading-6 text-slate-500">Enter your account details to access your dashboard.</p><p className="mt-4 text-sm text-slate-600">New applicant? <Link to="/register" className="font-bold text-[#a47b2d] hover:underline">Register for a course</Link></p></div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block"><span className="mb-2 block text-sm font-bold text-slate-700">Email or Student /  ID</span><input type="text" placeholder="Enter your email or ID" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#c9a15a] focus:bg-white focus:ring-4 focus:ring-[#c9a15a]/15" /></label>
          <label className="block"><span className="mb-2 block text-sm font-bold text-slate-700">Password</span><span className="relative block"><input type={showPassword?'text':'password'} placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#c9a15a] focus:bg-white focus:ring-4 focus:ring-[#c9a15a]/15"/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-[#152352]">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
          <div className="flex justify-end"><button type="button" className="text-xs font-semibold text-slate-500 hover:text-[#a47b2d]">Forgot password?</button></div>
          <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152352] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#152352]/20 transition hover:-translate-y-0.5 hover:bg-[#20356d] disabled:cursor-not-allowed disabled:opacity-60">{submitting?'Signing in…':'Sign in to portal'} <ArrowRight size={17}/></button>
        </form><div className="mt-8 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400"><BookOpen size={14}/> Titan Training Center · Learning Management System</div>
      </div></section>
    </div>
  </main>;
}
