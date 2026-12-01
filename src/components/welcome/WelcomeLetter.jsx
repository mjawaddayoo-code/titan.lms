import React from 'react';
import { CalendarDays, MapPin, Phone, Mail, KeyRound } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { formatCurrency } from '../../utils/currency.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '-');

// A full A4-ish printable page - distinct from the small IdCardPreview card.
// Meant to be handed to a student/parent or teacher on their first day: it
// carries every field collected on the add form (not just the ID-card
// summary) plus their login details in one place. `person` is the
// student/teacher record as returned by the API (class/assignedClasses
// already resolved to display names by the caller); `credentials` /
// `unusedParentCredentials` come straight from the create (or reset-password)
// response.
export default function WelcomeLetter({ type, person, credentials, unusedParentCredentials }) {
  if (!person) return null;
  const isStudent = type === 'student';
  const isParent = false;

  const details = isStudent
    ? [
        ['Student ID', person.studentId],
        ['Class', `${person.className || '-'}${person.section ? `-${person.section}` : ''}`],
        ['Roll No.', person.roll ?? '-'],
        ['Guardian', person.guardian || '-'],
        ['Date of Birth', fmtDate(person.dob)],
        ['Gender', person.gender || '-'],
        ['Admission Date', fmtDate(person.admissionDate || person.createdAt)],
        ['Phone', person.phone || '-'],
      ]
    : isParent
    ? [
        ['Relationship', person.relationship || '-'],
        ['CNIC', person.cnic || '-'],
        ['Phone', person.phone || '-'],
        ['Children', (person.children || []).map((c) => c.name).join(', ') || '-'],
      ]
    : [
        ['Teacher ID', person.teacherId],
        ['Subject', person.subject || '-'],
        ['Salary', person.salary ? formatCurrency(person.salary) : '-'],
        ['Qualification', person.qualification || '-'],
        ['Joined', fmtDate(person.joined || person.createdAt)],
        ['Classes', (person.classNames || []).join(', ') || '-'],
        ['Phone', person.phone || '-'],
      ];

  return (
    <div
      id="printable-area"
      className="max-w-2xl mx-auto bg-white text-titan-text print:shadow-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b-4 border-titan-accent pb-4 mb-6">
        <Logo size={40} showWordmark />
        <div className="text-right">
          <p className="text-sm font-semibold">{isStudent ? 'Student Welcome Letter' :  'Staff Welcome Letter'}</p>
          <p className="text-[11px] text-titan-sub">Issued {fmtDate(new Date())}</p>
        </div>
      </div>

      <h1 className="text-xl font-bold mb-1">Welcome, {person.name}!</h1>
      <p className="text-sm text-titan-sub mb-6">
        {isStudent
          ? "We're delighted to have you join us. Please keep this letter safe - it has everything you need for your first day and your portal login."
          : isParent
          ? "Thank you for joining the Parent Portal. Please keep this letter safe - it has your login details and linked children."
          : "Welcome to the team. Please keep this letter safe - it has your staff details and portal login."}
      </p>

      {/* Photo + name block */}
      <div className="flex items-center gap-4 mb-6">
        <img
          src={person.photo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(person.name)}`}
          alt={person.name}
          crossOrigin="anonymous"
          className="w-16 h-16 rounded-2xl object-cover ring-4 ring-titan-bg bg-titan-bg"
        />
        <div>
          <p className="font-semibold text-base">{person.name}</p>
          {person.email && (
            <p className="text-xs text-titan-sub flex items-center gap-1 mt-0.5"><Mail size={12} /> {person.email}</p>
          )}
          {person.address && (
            <p className="text-xs text-titan-sub flex items-center gap-1 mt-0.5"><MapPin size={12} /> {person.address}</p>
          )}
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {details.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-titan-border px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-wide text-titan-sub">{label}</p>
            <p className="text-sm font-medium mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* Login credentials */}
      <div className="rounded-2xl border-2 border-titan-accent bg-titan-accentSoft/40 p-4 mb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-titan-accent mb-2 flex items-center gap-1.5">
          <KeyRound size={13} /> Portal Login
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] text-titan-sub">
              {credentials?.loginId === person.studentId ? 'Student ID' : 'Email'}
            </p>
            <p className="text-sm font-mono font-semibold">{credentials?.loginId || credentials?.email}</p>
          </div>
          <div>
            <p className="text-[10px] text-titan-sub">Password</p>
            <p className="text-sm font-mono font-semibold">{credentials?.password}</p>
          </div>
        </div>
      </div>

      {/* Parent credentials, if any */}

      <div className="flex items-center justify-between border-t border-dashed border-titan-border pt-3 mt-6 text-[11px] text-titan-sub">
        <span className="flex items-center gap-1"><CalendarDays size={12} /> {fmtDate(new Date())}</span>
        <span>Please change your password after your first login.</span>
      </div>
    </div>
  );
}
