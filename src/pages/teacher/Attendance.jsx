import React, { useEffect, useMemo, useState } from 'react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as classService from '../../services/classService.js';
import * as attendanceService from '../../services/attendanceService.js';

const todayStr = () => new Date().toISOString().slice(0, 10);
const daysAgoStr = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

// Teachers can VIEW attendance for their assigned classes only - they can
// never mark, edit, or delete it (only Receptionist/Admin can). This page
// is intentionally read-only: no status pickers, no Save button. The
// backend enforces the same restriction independently (see
// attendanceController.getAttendanceHistory), so even a direct API call
// from a teacher account can't bypass this.
export default function TeacherAttendance() {
  const { user } = useAuth();
  const teacher = user.teacher;

  const [myClasses, setMyClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const res = await classService.getClasses();
        const assigned = new Set((teacher.assignedClasses || []).map((c) => (typeof c === 'string' ? c : c._id)));
        const filtered = res.items.filter((c) => assigned.has(c._id));
        setMyClasses(filtered);
        if (filtered.length) setClassId(filtered[0]._id);
      } catch (err) {
        setError(err.message);
      }
    };
    loadClasses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    if (!classId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await attendanceService.getAttendanceHistory({ classId, from: daysAgoStr(30), to: todayStr() });
      setSessions(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  const studentRows = useMemo(() => {
    const byStudent = new Map();
    sessions.forEach((s) => {
      s.records.forEach((r) => {
        if (!r.student || !r.student._id) return;
        const key = r.student._id;
        const row = byStudent.get(key) || { id: key, name: r.student.name, Present: 0, Absent: 0, Leave: 0, total: 0 };
        row[r.status] = (row[r.status] || 0) + 1;
        row.total += 1;
        byStudent.set(key, row);
      });
    });
    return Array.from(byStudent.values())
      .map((row) => ({ ...row, pct: row.total ? Math.round((row.Present / row.total) * 100) : 0 }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sessions]);

  if (!myClasses.length && !loading) {
    return (
      <div>
        <SectionHeader title="Attendance" subtitle="View only — marked by reception" />
        <Card className="p-6">
          <EmptyState title="No classes assigned yet" subtitle="Ask an admin to assign you to a class to view its attendance." />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        title="Attendance"
        subtitle="View only — attendance is taken once per day by reception"
        action={
          <Select value={classId} onChange={(e) => setClassId(e.target.value)} className="w-48">
            {myClasses.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </Select>
        }
      />

      {loading ? (
        <Card className="p-6"><LoadingState label="Loading attendance..." /></Card>
      ) : error ? (
        <Card className="p-6"><ErrorState message={error} onRetry={load} /></Card>
      ) : studentRows.length === 0 ? (
        <Card className="p-6"><EmptyState title="No attendance recorded yet" subtitle="Once reception marks attendance, it will show up here." /></Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-titan-sub">
                  {['Student', 'Present', 'Absent', 'Leave', 'Attendance %'].map((h) => (
                    <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {studentRows.map((r) => (
                  <tr key={r.id} className="border-t hover:bg-slate-50 border-titan-border">
                    <td className="px-5 py-3 font-medium whitespace-nowrap text-titan-text">{r.name}</td>
                    <td className="px-5 py-3 text-titan-sub">{r.Present}</td>
                    <td className="px-5 py-3 text-titan-sub">{r.Absent}</td>
                    <td className="px-5 py-3 text-titan-sub">{r.Leave}</td>
                    <td className="px-5 py-3">
                      <Badge tone={r.pct > 85 ? 'success' : r.pct > 70 ? 'warn' : 'danger'}>{r.pct}%</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
