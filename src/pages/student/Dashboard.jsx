import React, { useEffect, useState } from 'react';
import { BookOpen, FileText, Clock3, Hash, MapPin, BadgeCheck } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as subjectService from '../../services/subjectService.js';
import * as assignmentService from '../../services/assignmentService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function StudentDashboard() {
  const { user } = useAuth();
  const myClassId = user.student?.class?._id || user.student?.class;
  const enrolledClass = user?.student?.class && typeof user.student.class === 'object' ? user.student.class : {};
  const classDays = Array.isArray(enrolledClass.days) ? enrolledClass.days : [];
  const classTime = enrolledClass.startTime && enrolledClass.endTime ? `${enrolledClass.startTime} – ${enrolledClass.endTime}` : '';
  const courseDuration = enrolledClass.durationLabel || user?.student?.course?.durationLabel || ''; 

  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [subjectsRes, assignmentsRes] = await Promise.all([
        subjectService.getSubjects(),
        assignmentService.getAssignments(),
      ]);
      const mySubjects = subjectsRes.items.filter((s) =>
        (s.classes || []).some((c) => (c._id || c) === myClassId)
      );
      setSubjects(mySubjects);
      setAssignments(assignmentsRes.items);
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

  const upcomingAssignments = assignments.filter((a) => new Date(a.dueDate) >= new Date()).slice(0, 5);

  return (
    <div>
      <SectionHeader title={`Hi, ${user?.name?.split(' ')[0] || 'Student'}`} subtitle="Here's what's coming up." />

      {loading ? (
        <Card><LoadingState label="Loading your dashboard..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : (
        <>
          <Card className="p-5 mb-6 flex items-center gap-4">
            <Avatar name={user?.name} photo={user?.student?.photo} size={56} />
            <div>
              <p className="text-base font-semibold text-titan-text">{user?.name}</p>
              <p className="text-sm text-titan-sub">
                {user?.student?.studentId || String(user?.student?.roll ?? '').padStart(6, '0')} • Roll {user?.student?.studentId || String(user?.student?.roll ?? '').padStart(6, '0')} • {user?.student?.class?.name || 'No class'}
              </p>
            </div>
          </Card>

          <Card className="mb-6 overflow-hidden">
            <div className="border-b border-titan-border p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-titan-sub">My enrolled course</p>
                  <h2 className="mt-1.5 text-2xl font-bold text-titan-text sm:text-3xl">{user?.student?.course?.title || user?.student?.course?.name || user?.student?.class?.name || 'Course details'}</h2>
                  <p className="mt-1 text-sm text-titan-sub">{user?.student?.course?.description || 'Your course, batch and student details in one place.'}</p>
                </div>
                <span className="rounded-full bg-titan-accentSoft px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-titan-accent">{user?.student?.status || 'Enrolled'}</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {classDays.length > 0 && <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><Clock3 size={15}/>{classDays.join(', ')}</span>}
                {classTime && <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><Clock3 size={15}/>{classTime}</span>}
                {courseDuration && <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><BookOpen size={15}/>{courseDuration}</span>}
                <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><BadgeCheck size={15}/>Batch: {user?.student?.batch?.name || user?.student?.class?.name || user?.student?.class?.section || 'Assigned by center'}</span>
              </div>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-center gap-3 rounded-xl bg-titan-bg p-3"><Hash size={20} className="text-titan-sub"/><div><p className="text-xs text-titan-sub">Roll number</p><p className="text-sm font-semibold text-titan-text">{user?.student?.roll || user?.student?.rollNumber || 'Pending'}</p></div></div>
              <div className="flex items-center gap-3 rounded-xl bg-titan-bg p-3"><MapPin size={20} className="text-titan-sub"/><div><p className="text-xs text-titan-sub">Campus</p><p className="text-sm font-semibold text-titan-text">{enrolledClass.campus || user?.student?.campus?.name || user?.student?.campus || 'Contact center'}</p></div></div>
              <div className="flex items-center gap-3 rounded-xl bg-titan-bg p-3"><MapPin size={20} className="text-titan-sub"/><div><p className="text-xs text-titan-sub">City</p><p className="text-sm font-semibold text-titan-text">{enrolledClass.city || user?.student?.city || user?.student?.campus?.city || 'Contact center'}</p></div></div>
              <div className="flex items-center gap-3 rounded-xl bg-titan-bg p-3"><BookOpen size={20} className="text-titan-sub"/><div><p className="text-xs text-titan-sub">Class / Batch</p><p className="text-sm font-semibold text-titan-text">{user?.student?.class?.name || user?.student?.class?.section || 'Not assigned'}</p></div></div>
            </div>
          </Card>

          <div className="grid grid-cols-2 lg:grid-cols-2 gap-4 mb-6">
            <StatCard icon={BookOpen} label="My Subjects" value={subjects.length} tone="accent" />
            <StatCard icon={FileText} label="Assignments" value={assignments.length} tone="success" />
          </div>

          <Card>
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Upcoming Assignments</p>
            </div>
            {upcomingAssignments.length === 0 ? (
              <EmptyState icon={FileText} title="No upcoming assignments" />
            ) : (
              <div className="divide-y divide-titan-border">
                {upcomingAssignments.map((a) => (
                  <div key={a._id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm text-titan-text">{a.title}</p>
                      <p className="text-xs text-titan-sub">{a.subject?.name}</p>
                    </div>
                    <Badge tone={statusTone(a.status)}>{fmtDate(a.dueDate)}</Badge>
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
