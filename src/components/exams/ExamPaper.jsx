import React from 'react';
import Logo from '../common/Logo.jsx';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }) : '-');

// A real, printable school examination paper - not a dashboard card. Meant
// to be printed and handed out on exam day: school header, exam metadata
// table, a blank student-info line for the student to fill in by hand, and
// a ruled answer/question area with a marks-allocation column, closing
// with an invigilator signature line. Uses the same #printable-area /
// window.print() pattern as WelcomeLetter and VoucherPreview.
export default function ExamPaper({ exam, className }) {
  if (!exam) return null;
  const classNames = (exam.classes || []).map((c) => c.name).join(', ');

  return (
    <div className={`bg-white text-slate-900 ${className || ''}`} style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
      {/* School header */}
      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <Logo size={40} />
          <div>
            <p className="text-lg font-bold tracking-wide">Titan School</p>
            <p className="text-[11px] text-slate-600">Examination Department</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-600">Academic Session</p>
          <p className="text-sm font-semibold">{new Date().getFullYear()} - {new Date().getFullYear() + 1}</p>
        </div>
      </div>

      <h1 className="text-center text-xl font-bold uppercase tracking-wide mb-1">{exam.title}</h1>
      <p className="text-center text-xs text-slate-600 mb-4">{exam.subject?.name || 'Subject'} Examination</p>

      {/* Exam metadata table */}
      <table className="w-full text-xs border border-slate-400 mb-4" style={{ borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50 w-1/4">Class</td>
            <td className="border border-slate-400 px-2 py-1.5 w-1/4">{classNames || '-'}</td>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50 w-1/4">Subject</td>
            <td className="border border-slate-400 px-2 py-1.5 w-1/4">{exam.subject?.name || '-'}</td>
          </tr>
          <tr>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50">Date</td>
            <td className="border border-slate-400 px-2 py-1.5">{fmtDate(exam.date)}</td>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50">Time</td>
            <td className="border border-slate-400 px-2 py-1.5">{exam.time || '-'}</td>
          </tr>
          <tr>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50">Duration</td>
            <td className="border border-slate-400 px-2 py-1.5">{exam.duration || '-'}</td>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50">Total Marks</td>
            <td className="border border-slate-400 px-2 py-1.5 font-bold">{exam.totalMarks}</td>
          </tr>
          {exam.room && (
            <tr>
              <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50">Room</td>
              <td className="border border-slate-400 px-2 py-1.5" colSpan={3}>{exam.room}</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Student info line - filled in by hand on the day */}
      <div className="grid grid-cols-3 gap-3 text-xs mb-4">
        <div className="border-b border-slate-500 pb-1">
          <span className="text-slate-500">Student Name: </span>
          <span>&nbsp;</span>
        </div>
        <div className="border-b border-slate-500 pb-1">
          <span className="text-slate-500">Roll No: </span>
          <span>&nbsp;</span>
        </div>
        <div className="border-b border-slate-500 pb-1">
          <span className="text-slate-500">Section: </span>
          <span>&nbsp;</span>
        </div>
      </div>

      {/* Instructions */}
      {exam.instructions && (
        <div className="border border-slate-400 rounded px-3 py-2 mb-4 text-xs">
          <p className="font-semibold uppercase tracking-wide text-[10px] mb-1 text-slate-600">Instructions</p>
          <p className="whitespace-pre-line">{exam.instructions}</p>
        </div>
      )}

      {/* Questions / marks allocation table */}
      <table className="w-full text-xs border border-slate-400" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th className="border border-slate-400 px-2 py-1.5 bg-slate-50 w-12">Q#</th>
            <th className="border border-slate-400 px-2 py-1.5 bg-slate-50 text-left">Question</th>
            <th className="border border-slate-400 px-2 py-1.5 bg-slate-50 w-20">Marks</th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4, 5].map((n) => (
            <tr key={n} style={{ height: 40 }}>
              <td className="border border-slate-400 text-center align-top py-2">{n}</td>
              <td className="border border-slate-400 align-top py-2">&nbsp;</td>
              <td className="border border-slate-400 align-top py-2">&nbsp;</td>
            </tr>
          ))}
          <tr>
            <td className="border border-slate-400 text-right font-semibold py-1.5" colSpan={2}>Total</td>
            <td className="border border-slate-400 font-bold py-1.5 text-center">{exam.totalMarks}</td>
          </tr>
        </tbody>
      </table>

      {/* Signature area */}
      <div className="flex justify-between mt-10 text-xs">
        <div className="text-center">
          <div className="border-t border-slate-500 w-32 mb-1" />
          <p>Invigilator Signature</p>
        </div>
        <div className="text-center">
          <div className="border-t border-slate-500 w-32 mb-1" />
          <p>Principal Signature</p>
        </div>
      </div>
    </div>
  );
}
