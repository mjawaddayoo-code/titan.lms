import React from 'react';
import Logo from '../common/Logo.jsx';

const STATUS_COLOR = { Pass: '#16a34a', Fail: '#dc2626' };

// A real printable school marksheet - not a dashboard card. Renders one
// student's aggregated result document (from resultService.getMarksheet /
// exactly the way a physical report card
// looks: school header, student identity block, a subject-by-subject
// marks table, then the summary (total/obtained/percentage/grade/status)
// and a signature block. Same print pattern as ExamPaper/WelcomeLetter.
export default function Marksheet({ marksheet }) {
  if (!marksheet) return null;
  const { student, term, subjects, totalMarks, obtainedMarks, percentage, grade, status } = marksheet;

  return (
    <div className="bg-white text-slate-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
      {/* School header */}
      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <div>
            <p className="text-lg font-bold tracking-wide">Titan School</p>
            <p className="text-[11px] text-slate-600">Student Report Card / Marksheet</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-600">Academic Session</p>
          <p className="text-sm font-semibold">{student.session || `${new Date().getFullYear()} - ${new Date().getFullYear() + 1}`}</p>
        </div>
      </div>

      <h1 className="text-center text-lg font-bold uppercase tracking-wide mb-4">{term} Result</h1>

      {/* Student identity block */}
      <table className="w-full text-xs border border-slate-400 mb-4" style={{ borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50 w-1/4">Student Name</td>
            <td className="border border-slate-400 px-2 py-1.5 w-1/4">{student.name}</td>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50 w-1/4">Roll No.</td>
            <td className="border border-slate-400 px-2 py-1.5 w-1/4">{student.studentId || String(student.roll ?? '').padStart(6, '0')}</td>
          </tr>
          <tr>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50">Class</td>
            <td className="border border-slate-400 px-2 py-1.5">{student.class?.name || '-'}</td>
            <td className="border border-slate-400 px-2 py-1.5 font-semibold bg-slate-50">Student ID</td>
            <td className="border border-slate-400 px-2 py-1.5">{student.studentId}</td>
          </tr>
        </tbody>
      </table>

      {/* Subject marks table */}
      {subjects.length === 0 ? (
        <p className="text-center text-xs text-slate-500 py-8">No results have been entered for this term yet.</p>
      ) : (
        <table className="w-full text-xs border border-slate-400 mb-4" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th className="border border-slate-400 px-2 py-1.5 bg-slate-50 text-left">Subject</th>
              <th className="border border-slate-400 px-2 py-1.5 bg-slate-50">Exam</th>
              <th className="border border-slate-400 px-2 py-1.5 bg-slate-50 w-20">Total Marks</th>
              <th className="border border-slate-400 px-2 py-1.5 bg-slate-50 w-24">Obtained Marks</th>
              <th className="border border-slate-400 px-2 py-1.5 bg-slate-50 w-16">Grade</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s, i) => (
              <tr key={i}>
                <td className="border border-slate-400 px-2 py-1.5">{s.subject}</td>
                <td className="border border-slate-400 px-2 py-1.5 text-center">{s.exam || '-'}</td>
                <td className="border border-slate-400 px-2 py-1.5 text-center">{s.total}</td>
                <td className="border border-slate-400 px-2 py-1.5 text-center font-medium">{s.obtained}</td>
                <td className="border border-slate-400 px-2 py-1.5 text-center">{s.grade}</td>
              </tr>
            ))}
            <tr>
              <td className="border border-slate-400 px-2 py-1.5 font-semibold text-right" colSpan={2}>Total</td>
              <td className="border border-slate-400 px-2 py-1.5 text-center font-bold">{totalMarks}</td>
              <td className="border border-slate-400 px-2 py-1.5 text-center font-bold">{obtainedMarks}</td>
              <td className="border border-slate-400 px-2 py-1.5" />
            </tr>
          </tbody>
        </table>
      )}

      {/* Summary */}
      {subjects.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="border border-slate-400 rounded px-3 py-2 text-center">
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Percentage</p>
            <p className="text-lg font-bold">{percentage}%</p>
          </div>
          <div className="border border-slate-400 rounded px-3 py-2 text-center">
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Overall Grade</p>
            <p className="text-lg font-bold">{grade}</p>
          </div>
          <div className="border border-slate-400 rounded px-3 py-2 text-center">
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Result</p>
            <p className="text-lg font-bold" style={{ color: STATUS_COLOR[status] || '#0f172a' }}>{status}</p>
          </div>
        </div>
      )}

      {/* Signature area */}
      <div className="flex justify-between mt-10 text-xs">
        <div className="text-center">
          <div className="border-t border-slate-500 w-32 mb-1" />
          <p>Class Teacher Signature</p>
        </div>
        <div className="text-center">
          <div className="border-t border-slate-500 w-32 mb-1" />
          <p>Principal Signature</p>
        </div>
      </div>
    </div>
  );
}
