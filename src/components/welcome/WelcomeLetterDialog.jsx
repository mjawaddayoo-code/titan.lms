import React, { useState } from 'react';
import { X, Printer, Download, MailCheck, MailX } from 'lucide-react';
import Button from '../common/Button.jsx';
import WelcomeLetter from './WelcomeLetter.jsx';

// Shown right after a student/teacher is created, and reusable any time
// later from their profile (after a password reset) - see "Print Welcome
// Letter" in StudentProfileModal / TeacherProfileModal. Backing print CSS
// is the #printable-area rule in src/index.css, same one IdCardPreview
// uses - only one of these is ever mounted at a time so there's no clash.
export default function WelcomeLetterDialog({ open, onClose, type, person, credentials, emailSent }) {
  const [downloading, setDownloading] = useState(false);
  if (!open || !person) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const node = document.getElementById('printable-area');
      const canvas = await html2canvas(node, { scale: 2.5, backgroundColor: '#ffffff', useCORS: true });
      const link = document.createElement('a');
      link.download = `${(person.name || 'welcome-letter').replace(/\s+/g, '-')}-welcome.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to export welcome letter image:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8 bg-slate-900/50 print:bg-white print:p-0">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between mb-3 print:hidden">
          <p className="text-sm font-medium text-white">
            {type === 'teacher' ? 'Teacher' : 'Student'} account created — share this before it closes
          </p>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
            <X size={18} />
          </button>
        </div>

        <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-xl print:shadow-none print:rounded-none print:p-0">
          <WelcomeLetter type={type} person={person} credentials={credentials} />
        </div>

        {typeof emailSent === 'boolean' && (
          <div className={`mt-3 flex items-center gap-2 text-xs rounded-lg px-3 py-2 print:hidden ${emailSent ? 'bg-titan-successSoft text-titan-success' : 'bg-titan-warnSoft text-titan-warn'}`}>
            {emailSent ? <MailCheck size={14} /> : <MailX size={14} />}
            {emailSent ? 'Login details were also emailed to them.' : "Email not sent — share this letter in person."}
          </div>
        )}

        <div className="flex justify-center gap-2 mt-4 print:hidden">
          <Button size="sm" onClick={handleDownload} loading={downloading}>
            <Download size={14} /> Download
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer size={14} /> Print
          </Button>
          <Button variant="outline" size="sm" onClick={onClose}>Done</Button>
        </div>
      </div>
    </div>
  );
}
