import React, { useEffect, useState } from 'react';
import { CalendarDays, Check, X, Coffee } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as attendanceService from '../../services/attendanceService.js';

export default function StudentAttendance() {
  const { user } = useAuth();
  const student = user.student;

  const [items, setItems] = useState([]);
  const [percentage, setPercentage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await attendanceService.getStudentAttendance(student._id);
      setItems(res.items);
      setPercentage(res.percentage);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = items.reduce(
    (acc, h) => {
      acc[h.status] = (acc[h.status] || 0) + 1;
      return acc;
    },
    { Present: 0, Absent: 0, Leave: 0 }
  );

  return (
    <div>
      <SectionHeader title="My Attendance" subtitle={`${student.section ? `Section ${student.section}` : ''} • view only`} />

      {loading ? (
        <Card className="p-6">
          <LoadingState label="Loading your attendance..." />
        </Card>
      ) : error ? (
        <Card className="p-6">
          <ErrorState message={error} onRetry={load} />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
            <StatCard icon={CalendarDays} label="Total Sessions" value={items.length} />
            <StatCard icon={Check} label="Present" value={counts.Present} tone="success" />
            <StatCard icon={X} label="Absent" value={counts.Absent} tone="danger" />
            <StatCard icon={Coffee} label="Leave" value={counts.Leave} tone="warn" />
            <StatCard icon={CalendarDays} label="Attendance %" value={`${percentage}%`} tone={percentage > 85 ? 'success' : percentage > 70 ? 'warn' : 'danger'} />
          </div>
          <Card>
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Attendance History</p>
              <p className="text-xs mt-0.5 text-titan-sub">Marked once per day by reception — view only.</p>
            </div>
            {items.length === 0 ? (
              <EmptyState icon={CalendarDays} title="No attendance recorded yet" subtitle="Your attendance history will show up here once a teacher marks it." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-titan-sub">
                      {['Date', 'Class', 'Status'].map((h) => (
                        <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((h, i) => (
                      <tr key={i} className="border-t hover:bg-slate-50 border-titan-border">
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{h.date}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{h.class?.name || '-'}</td>
                        <td className="px-5 py-3">
                          <Badge tone={statusTone(h.status)}>{h.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
