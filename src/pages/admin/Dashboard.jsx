import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  CartesianGrid, XAxis, YAxis, Tooltip, Legend,
} from 'recharts';
import { Users, GraduationCap, Layers, CalendarCheck } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as reportService from '../../services/reportService.js';

// Titan color tokens (mirrors tailwind.config.js `titan.*`, since Recharts
// needs literal color strings rather than Tailwind classes).
const COLORS = {
  border: '#E2E8F0',
  sub: '#64748B',
  accent: '#4F46E5',
  success: '#16A34A',
  warn: '#D97706',
  danger: '#DC2626',
};

const FEE_STATUS_COLOR = { Paid: COLORS.success, Unpaid: COLORS.warn, Overdue: COLORS.danger };

function ChartCard({ title, empty, children }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold mb-4 text-titan-text">{title}</p>
      {empty ? (
        <EmptyState title="No data yet" subtitle="This chart will populate once real records exist for it." />
      ) : (
        children
      )}
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await reportService.getDashboardStats();
      setStats(res.stats);
      setCharts(res.charts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <SectionHeader
        title={`Good Morning, ${user?.name?.split(' ')[0] || 'Admin'}`}
        subtitle="Manage your school from one place."
      />

      {loading && <Card><LoadingState label="Loading dashboard stats..." /></Card>}
      {!loading && error && <Card><ErrorState message={error} onRetry={load} /></Card>}

      {!loading && !error && stats && charts && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard icon={Users} label="Total Students" value={stats.totalStudents} tone="accent" />
            <StatCard icon={GraduationCap} label="Total Teachers" value={stats.totalTeachers} tone="accent" />
            <StatCard icon={Layers} label="Total Classes" value={stats.totalClasses} tone="accent" />
            <StatCard icon={CalendarCheck} label="Today's Attendance" value={`${stats.todayAttendance}%`} tone="success" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            <ChartCard title="Student Enrollment" empty={charts.enrollmentTrend.every((m) => m.students === 0)}>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={charts.enrollmentTrend}>
                  <CartesianGrid stroke={COLORS.border} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 12 }} />
                  <Line type="monotone" dataKey="students" stroke={COLORS.accent} strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Attendance Overview" empty={charts.attendanceOverview.length === 0}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={charts.attendanceOverview}>
                  <CartesianGrid stroke={COLORS.border} vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 12 }} />
                  <Bar dataKey="present" fill={COLORS.accent} radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard title="Fee Collection" empty={charts.feeCollection.length === 0}>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={charts.feeCollection} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2}>
                    {charts.feeCollection.map((e, i) => (
                      <Cell key={i} fill={FEE_STATUS_COLOR[e.name] || COLORS.sub} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>


          </div>
        </>
      )}
    </div>
  );
}
