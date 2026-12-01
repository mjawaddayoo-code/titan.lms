import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../../components/common/ThemeToggle.jsx';
import { ArrowLeft, BookOpen, CheckCircle2, GraduationCap, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import Logo from '../../components/common/Logo.jsx';

const initial = { name:'', guardian:'', email:'', phone:'', whatsapp:'', cnic:'', address:'', dob:'', gender:'', education:'', courseId:'' };
export default function PublicRegistration() {
  const [form, setForm] = useState(initial);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  useEffect(() => { api.get('/admissions/courses').then(r => setCourses(r.data.items || [])).catch(e => setError(e.message)).finally(() => setLoading(false)); }, []);
  const selected = courses.find(c => c._id === form.courseId);
  const update = e => { const {name,value}=e.target; setForm(p => ({...p,[name]:value})); };
  const submit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try { const r=await api.post('/admissions/applications', form); setSuccess(r.data.applicationNo); setForm(initial); }
    catch(e) { setError(e.message || 'Could not submit your application.'); }
    finally { setSubmitting(false); }
  };
  return <main className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-[#f8f0df] text-slate-800">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5"><Link to="/" aria-label="Titan home"><Logo size={38}/></Link><div className="flex items-center gap-2"><ThemeToggle /><Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#c9a15a]"><ArrowLeft size={16}/> Back to Home</Link><Link to="/login" className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#c9a15a] sm:inline-flex">Portal Login</Link></div></header>
    <section className="mx-auto grid max-w-6xl gap-8 px-5 pb-14 pt-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
      <div className="rounded-3xl bg-gradient-to-br from-[#152352] via-[#1b2d60] to-[#263b70] p-8 text-white shadow-xl shadow-[#152352]/10 sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold"><GraduationCap size={15}/> TITAN TRAINING CENTER</span>
        <h1 className="mt-7 text-3xl font-extrabold leading-tight sm:text-4xl">Start your learning journey.</h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-slate-200">Choose an available course and submit your registration. Our center team will review your application and contact you with the next steps.</p>
        <div className="mt-8 space-y-4 text-sm"><p className="flex gap-3"><CheckCircle2 size={19}/> Choose the course you want to learn</p><p className="flex gap-3"><CheckCircle2 size={19}/> Application reviewed by the center team</p><p className="flex gap-3"><ShieldCheck size={19}/> Portal access after approval</p></div>
        <div className="mt-10 rounded-2xl border border-white/20 bg-white/[0.08] p-4"><p className="text-xs uppercase tracking-widest text-[#ead8ae]">Please note</p><p className="mt-2 text-sm leading-6">Submitting this form does not create an active account. Login details are sent after your application is approved.</p></div>
      </div>
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
        {success ? <div className="py-10 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f8f0df] text-[#152352]"><CheckCircle2 size={32}/></div><h2 className="mt-5 text-2xl font-bold">Application submitted!</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Keep this reference number to track your registration with the center.</p><p className="mx-auto mt-5 inline-block rounded-xl bg-[#f8f0df] px-5 py-3 font-mono text-lg font-bold text-[#152352]">{success}</p><button onClick={()=>{setSuccess('');setError('');}} className="mt-6 block w-full rounded-xl bg-[#152352] px-4 py-3 font-semibold text-white hover:bg-[#20356d]">Submit another application</button></div> :
        <><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#a47b2d]">Admissions / Registration</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight">Apply for a course</h2><p className="mt-2 text-sm text-slate-500">Fill in your details carefully. Fields marked * are required.</p></div>
        {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        {loading ? <div className="py-12 text-center text-sm text-slate-500">Loading available courses…</div> : <form onSubmit={submit} className="mt-6 space-y-5">
          <div><h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fbf8f0] text-[#a47b2d]">1</span> Personal information</h3><div className="grid gap-4 sm:grid-cols-2">
          {[['name','Full name *','text'],['guardian',"Father's / Guardian's name *",'text'],['email','Email address *','email'],['phone','Mobile number *','tel'],['dob','Date of birth','date'],['education','Last education','text']].map(([name,label,type])=><label key={name} className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span><input name={name} type={type} value={form[name]} onChange={update} required={['name','guardian','email','phone','cnic'].includes(name)} className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm outline-none transition focus:border-[#c9a15a] focus:bg-white focus:ring-4 focus:ring-[#c9a15a]/15" placeholder={type==='date'?'':'Enter '+label.replace(' *','').toLowerCase()}/></label>)}
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Gender</span><select name="gender" value={form.gender} onChange={update} className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm outline-none focus:border-[#c9a15a]"><option value="">Prefer not to say</option><option>Male</option><option>Female</option><option>Other</option></select></label>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">WhatsApp number (optional)</span><input name="whatsapp" type="tel" value={form.whatsapp} onChange={update} className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm outline-none focus:border-[#c9a15a]" placeholder="WhatsApp number"/></label>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">CNIC / B-Form *</span><input name="cnic" value={form.cnic} onChange={update} className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm outline-none focus:border-[#c9a15a]" required inputMode="numeric" pattern="[0-9]{5}-[0-9]{7}-[0-9]{1}|[0-9]{13}" title="Enter 13 digits, optionally in 12345-1234567-1 format" placeholder="12345-1234567-1"/></label>
          <label className="block sm:col-span-2"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Complete address *</span><textarea name="address" value={form.address} onChange={update} required rows={2} className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm outline-none focus:border-[#c9a15a] focus:ring-4 focus:ring-[#c9a15a]/15" placeholder="House, area, city"/></label></div></div>
          <div className="border-t border-slate-100 pt-5"><h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f8f0df] text-[#152352]">2</span> Course selection</h3>
          {courses.length===0 ? <div className="rounded-xl bg-[#fbf8f0] p-4 text-sm text-[#152352]"><BookOpen className="mb-2" size={18}/>No courses with batches are currently available. Please contact the training center.</div> : <div className="space-y-4"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Available course *</span><select name="courseId" value={form.courseId} onChange={update} required className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#c9a15a]"><option value="">Choose a course</option>{courses.map(c=><option key={c._id} value={c._id}>{c.title} — {c.duration}</option>)}</select></label>{selected && <div className="rounded-xl border border-[#e8d4a6] bg-[#fbf8f0] p-3 text-sm"><p className="font-semibold text-[#152352]">{selected.title}</p><p className="mt-1 text-xs leading-5 text-slate-600">{selected.description || 'Course details will be shared by the center.'}</p></div>}<p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-600">Your class batch is assigned automatically by the center after your application is approved. Your batch details will then be shared in your account email and student portal.</p></div>}</div>
          <button disabled={submitting || courses.length===0} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#152352] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#152352]/20 transition hover:-translate-y-0.5 hover:bg-[#20356d] disabled:cursor-not-allowed disabled:opacity-50">{submitting?'Submitting application…':'Submit registration'} <BookOpen size={17}/></button>
          <p className="text-center text-xs leading-5 text-slate-400">Your information will be reviewed by authorized Titan center staff.</p>
        </form>}</>}
      </div>
    </section>
    <footer className="border-t border-slate-200 bg-white/70 px-5 py-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} Titan LMS · Training Center Portal</footer>
  </main>;
}
