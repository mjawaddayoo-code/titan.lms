import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import Logo from '../../components/common/Logo.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as authService from '../../services/authService.js';

export default function ForcePasswordChange() {
  const { user, refreshUser } = useAuth(); const navigate = useNavigate();
  const [current, setCurrent] = useState(''); const [next, setNext] = useState(''); const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(''); const [saving, setSaving] = useState(false);
  const submit = async e => { e.preventDefault(); setError(''); if (next.length < 10) return setError('Use at least 10 characters for your new password.'); if (!/[A-Za-z]/.test(next) || !/\d/.test(next) || !/[^A-Za-z0-9]/.test(next)) return setError('Include letters, numbers, and a symbol.'); if (next !== confirm) return setError('The passwords do not match.'); setSaving(true); try { await authService.changePassword(current, next); await refreshUser(); navigate(`/${user.role}/dashboard`, { replace: true }); } catch (e) { setError(e.message || 'Could not change password.'); } finally { setSaving(false); } };
  return <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-sky-50 px-4 py-10"><div className="w-full max-w-md"><div className="mb-6 flex justify-center"><Logo size={44}/></div><Card className="p-7"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><ShieldCheck size={24}/></div><h1 className="text-xl font-bold text-slate-900">Secure your account</h1><p className="mt-2 text-sm leading-6 text-slate-500">Welcome to Titan, {user?.name || 'student'}. Please replace your temporary password before continuing to your portal.</p><form onSubmit={submit} className="mt-6 space-y-4"><Input label="Temporary password" type="password" autoComplete="current-password" value={current} onChange={e=>setCurrent(e.target.value)} required/><Input label="New password" type="password" autoComplete="new-password" value={next} onChange={e=>setNext(e.target.value)} required/><Input label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} required/>{error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}<p className="text-xs text-slate-500">Use at least 10 characters, including a letter, a number, and a symbol.</p><Button type="submit" className="w-full justify-center" loading={saving}>Update Password & Continue</Button></form></Card></div></main>;
}
