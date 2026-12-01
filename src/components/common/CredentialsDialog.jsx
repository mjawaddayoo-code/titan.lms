import React from 'react';
import { KeyRound, Copy, MailCheck, MailX } from 'lucide-react';
import Button from './Button.jsx';
import { useToast } from '../../hooks/useToast.js';

// Shown once, right after a student/teacher is created, so the admin can
// copy the login credential + password before this info disappears. The
// backend never returns the password again after this response.
export default function CredentialsDialog({ open, onClose, credentials, role, emailSent, unusedParentCredentials }) {
  const toast = useToast();
  if (!open || !credentials) return null;

  // Students without a real email log in with their Student ID instead
  // (see backend/controllers/authController.js) - credentials.loginId is
  // whichever of the two actually works, falling back to .email for
  // teachers/older responses that don't include loginId.
  const loginId = credentials.loginId || credentials.email;
  const loginLabel = loginId === credentials.email ? 'Email' : 'Student ID';

  const copy = () => {
    const parentLines = '';
    navigator.clipboard.writeText(`${loginLabel}: ${loginId}\nPassword: ${credentials.password}${parentLines}`);
    toast('Copied to clipboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
      <div className="w-full max-w-sm rounded-2xl p-5 bg-titan-card">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-full bg-titan-accentSoft">
            <KeyRound size={18} className="text-titan-accent" />
          </div>
          <div>
            <p className="text-sm font-medium text-titan-text">
              {role === 'teacher'
                ? 'Teacher'
                : role === 'receptionist'
                  ? 'Receptionist'
                  : role === 'admin'
                    ? 'Admin'
                    : 'Student'} account created
            </p>
            <p className="text-sm mt-1 text-titan-sub">
              Share these login details now — the password won't be shown again.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-titan-border p-3 space-y-2 bg-titan-bg">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-titan-sub">{loginLabel}</span>
            <span className="text-sm font-mono text-titan-text break-all">{loginId}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-titan-sub">Password</span>
            <span className="text-sm font-mono text-titan-text">{credentials.password}</span>
          </div>
        </div>


        <div className={`mt-3 flex items-center gap-2 text-xs rounded-lg px-3 py-2 ${emailSent ? 'bg-titan-successSoft text-titan-success' : 'bg-titan-warnSoft text-titan-warn'}`}>
          {emailSent ? <MailCheck size={14} /> : <MailX size={14} />}
          {emailSent
            ? 'Login details were also emailed to them.'
            : loginLabel === 'Student ID'
              ? 'No email on file for this student — share these details in person.'
              : "Email not sent — SMTP isn't configured in the backend .env yet. Share these details manually for now."}
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <Button variant="outline" size="sm" onClick={copy}>
            <Copy size={14} /> Copy
          </Button>
          <Button size="sm" onClick={onClose}>Done</Button>
        </div>
      </div>
    </div>
  );
}
