import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, GraduationCap, CalendarCheck, UserX, UserMinus, Wallet,
  CalendarDays, UserPlus, QrCode, Search, CreditCard,
} from 'lucide-react';import SectionHeader from '../../components/common/SectionHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import * as receptionService from '../../services/receptionService.js';
import { formatCurrency } from '../../utils/currency.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');
const fmtTime = (t) => t || '';

export default function ReceptionDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await receptionService.getDashboard();
      setData(res);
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
      <SectionHeader title="Front Desk" subtitle="Registration, attendance, fees and daily reception tasks" />

      {loading ? (
        <Card><LoadingState label="Loading dashboard..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard icon={Users} label="Total Students" value={data.stats.totalStudents} tone="accent" />
            <StatCard icon={GraduationCap} label="Total Teachers" value={data.stats.totalTeachers} tone="accent" />
            <StatCard icon={CalendarCheck} label="Present Today" value={data.stats.todayPresent} tone="success" />
            <StatCard icon={UserX} label="Absent Today" value={data.stats.todayAbsent} tone="danger" />
            <StatCard icon={UserMinus} label="On Leave Today" value={data.stats.todayLeave} tone="warn" />
            <StatCard icon={Wallet} label="Today's Collection" value={formatCurrency(data.stats.todaysFeeCollection)} tone="success" />
            <StatCard icon={Users} label="Students Paid Today" value={data.stats.todaysPaidStudentCount} tone="success" />
            <StatCard icon={CalendarDays} label="Today's Events" value={data.stats.todaysEventCount} tone="accent" />
          </div>

          <div className="flex items-center gap-2 flex-wrap mb-6">
            <Button size="sm" onClick={() => navigate('/reception/register-student')}><UserPlus size={14} /> Register Student</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/reception/qr-attendance')}><QrCode size={14} /> Mark Attendance</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/reception/search')}><Search size={14} /> Search</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/reception/vouchers')}><Wallet size={14} /> Fee Voucher</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/reception/id-cards')}><CreditCard size={14} /> ID Card</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/reception/events')}><CalendarDays size={14} /> Create Event</Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card className="lg:col-span-2">
              <div className="px-5 py-4 border-b border-titan-border flex items-center justify-between">
                <p className="text-sm font-semibold text-titan-text">Today's Events</p>
              </div>
              {data.todaysEvents.length === 0 ? (
                <EmptyState icon={CalendarDays} title="No events today" />
              ) : (
                <div className="divide-y divide-titan-border">
                  {data.todaysEvents.map((e) => (
                    <div key={e._id} className="px-5 py-3">
                      <p className="text-sm font-medium text-titan-text">{e.title}</p>
                      <p className="text-xs text-titan-sub mt-0.5">
                        {fmtTime(e.startTime)}{e.endTime ? `-${e.endTime}` : ''} {e.location ? `• ${e.location}` : ''} • {e.audience}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <div className="px-5 py-4 border-b border-titan-border">
                <p className="text-sm font-semibold text-titan-text">Recently Registered Students</p>
              </div>
              {data.recentStudents.length === 0 ? (
                <EmptyState icon={Users} title="No students yet" />
              ) : (
                <div className="divide-y divide-titan-border">
                  {data.recentStudents.map((s) => (
                    <div key={s._id} className="flex items-center gap-2.5 px-5 py-3">
                      <Avatar name={s.name} size={30} photo={s.photo} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-titan-text">{s.name}</p>
                        <p className="text-xs text-titan-sub">{s.studentId} • {s.class?.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <Card className="mt-5">
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Recently Registered Teachers</p>
            </div>
            {data.recentTeachers.length === 0 ? (
              <EmptyState icon={GraduationCap} title="No teachers yet" />
            ) : (
              <div className="divide-y divide-titan-border">
                {data.recentTeachers.map((t) => (
                  <div key={t._id} className="flex items-center gap-2.5 px-5 py-3">
                    <Avatar name={t.name} size={30} photo={t.photo} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate text-titan-text">{t.name}</p>
                      <p className="text-xs text-titan-sub">{t.teacherId} • {t.subject} • Joined {fmtDate(t.joined)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
