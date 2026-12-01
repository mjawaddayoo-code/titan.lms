import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers, Users, FileText, HelpCircle, CalendarCheck, Megaphone,
  ClipboardCheck, ScanLine, BookOpen, Clock3, Hash, MapPin, BadgeCheck,
} from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as teacherService from '../../services/teacherService.js';
import * as assignmentService from '../../services/assignmentService.js';
import * as quizService from '../../services/quizService.js';
import * as announcementService from '../../services/announcementService.js';
import * as attendanceService from '../../services/attendanceService.js';
import * as subjectService from '../../services/subjectService.js';
import api from '../../services/api.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');
const fmtDateTime = (d) => (d ? new Date(d).toLocaleString() : '-');

export default function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [myClasses, setMyClasses] = useState([]);
  const [myStudentsCount, setMyStudentsCount] = useState(0);
  const [subjects, setSubjects] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendanceSessions, setAttendanceSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        classesRes,
        studentsRes,
        subjectsRes,
        assignmentsRes,
        quizzesRes,
        announcementsRes,
        attendanceRes,
        coursesRes,
      ] = await Promise.all([
        teacherService.getMyClasses(),
        teacherService.getMyStudents(),
        subjectService.getSubjects({ teacher: user?.teacher?._id }),
        assignmentService.getAssignments(),
        quizService.getQuizzes(),
        announcementService.getAnnouncements(),
        attendanceService.getAttendanceHistory(),
        api.get('/courses/mine'),
      ]);
      setMyClasses(classesRes.items);
      setMyStudentsCount(studentsRes.items.length);
      setSubjects(subjectsRes.items);
      setMyCourses(coursesRes.data.items || []);
      setAssignments(assignmentsRes.items);
      setQuizzes(quizzesRes.items);
      setAnnouncements(announcementsRes.items);
      setAttendanceSessions(attendanceRes.items);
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

  const now = new Date();
  const upcomingAssignments = assignments
    .filter((a) => new Date(a.dueDate) >= now)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);
  const pendingAssignmentsCount = upcomingAssignments.length;

  const upcomingQuizzes = quizzes
    .filter((q) => new Date(q.date) >= now)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const recentAnnouncements = [...announcements]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // Attendance summary across every session recorded for this teacher's
  // assigned classes (backend already scopes /attendance to assignedClasses
  // for a teacher token, so no extra filtering is needed here).
  let presentCount = 0;
  let totalMarks = 0;
  attendanceSessions.forEach((session) => {
    session.records.forEach((r) => {
      totalMarks += 1;
      if (r.status === 'Present') presentCount += 1;
    });
  });
  const attendancePct = totalMarks ? Math.round((presentCount / totalMarks) * 100) : 0;
  const sessionsRecorded = attendanceSessions.length;

  return (
    <div>
      <SectionHeader
        title={`Welcome, ${user?.name?.split(' ')[0] || 'Teacher'}`}
        subtitle="Here's what's happening with your classes."
      />

      {loading ? (
        <Card><LoadingState label="Loading your dashboard..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : (
        <>
          <Card className="p-5 mb-6 flex items-center gap-4">
            <Avatar name={user?.name} photo={user?.teacher?.photo} size={56} />
            <div className="min-w-0">
              <p className="text-base font-semibold text-titan-text">{user?.name}</p>
              <p className="text-sm text-titan-sub">
                Teacher ID: {user?.teacher?.teacherId || 'Pending'} • {user?.teacher?.subject || 'Subject not assigned'}
              </p>
            </div>
          </Card>

          <section className="mb-6">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
              <div>
                <h2 className="text-lg font-bold text-titan-text">My Teaching Courses</h2>
                <p className="text-sm text-titan-sub">Your assigned courses and batches in one place.</p>
              </div>
              <span className="rounded-full bg-titan-accentSoft px-3 py-1 text-xs font-semibold text-titan-accent">{myClasses.length} assigned {myClasses.length === 1 ? 'batch' : 'batches'}</span>
            </div>
            {myClasses.length === 0 ? (
              <Card><EmptyState icon={Layers} title="No course batches assigned yet" subtitle="Ask the admin to assign a course batch to your teacher profile." /></Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {myClasses.map((courseClass) => {
                  const linkedCourse = myCourses.find(c => (c.classes || []).some(batch => String(batch._id || batch) === String(courseClass._id)));
                  const courseName = linkedCourse?.title || courseClass.course?.title || courseClass.course?.name || courseClass.subject?.name || courseClass.name || 'Assigned course';
                  const batchName = courseClass.batch?.name || courseClass.name || courseClass.section || 'Not assigned';
                  const campus = courseClass.campus?.name || courseClass.campus || user?.teacher?.campus?.name || user?.teacher?.campus || 'Not assigned';
                  const city = courseClass.city || courseClass.campus?.city || user?.teacher?.city || user?.teacher?.campus?.city || 'Not assigned';
                  const schedule = courseClass.schedule || courseClass.timing || user?.teacher?.schedule;
                  const days = Array.isArray(courseClass.days) ? courseClass.days : [];
                  const timeRange = courseClass.startTime && courseClass.endTime ? `${courseClass.startTime} – ${courseClass.endTime}` : '';
                  const duration = courseClass.durationLabel || '';
                  return (
                    <Card key={courseClass._id} className="overflow-hidden">
                      <div className="border-b border-titan-border p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-titan-sub">Teaching course</p>
                            <h3 className="mt-1.5 break-words text-xl font-bold text-titan-text sm:text-2xl">{courseName}</h3>
                            <p className="mt-1 text-sm text-titan-sub">Your assigned class and student group.</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-titan-accentSoft px-3 py-1.5 text-xs font-semibold text-titan-accent">ASSIGNED</span>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><BadgeCheck size={15} className="text-titan-sub"/>Batch: {batchName}</span>
                          {days.length > 0 && <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><Clock3 size={15} className="text-titan-sub"/>{days.join(', ')}</span>}
                          {timeRange && <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><Clock3 size={15} className="text-titan-sub"/>{timeRange}</span>}
                          {duration && <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><BookOpen size={15} className="text-titan-sub"/>{duration}</span>}
                          {schedule && <span className="inline-flex items-center gap-2 rounded-lg bg-titan-bg px-3 py-2 text-sm text-titan-text"><MapPin size={15} className="text-titan-sub"/>{schedule}</span>}
                        </div>
                      </div>
                      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
                        <div className="flex min-w-0 items-center gap-3 rounded-xl bg-titan-bg p-3"><Hash size={19} className="shrink-0 text-titan-sub"/><div className="min-w-0"><p className="text-xs text-titan-sub">Teacher ID</p><p className="truncate text-sm font-semibold text-titan-text">{user?.teacher?.teacherId || 'Pending'}</p></div></div>
                        <div className="flex min-w-0 items-center gap-3 rounded-xl bg-titan-bg p-3"><Users size={19} className="shrink-0 text-titan-sub"/><div className="min-w-0"><p className="text-xs text-titan-sub">Students</p><p className="text-sm font-semibold text-titan-text">{courseClass.studentCount ?? 'View class list'}</p></div></div>
                        <div className="flex min-w-0 items-center gap-3 rounded-xl bg-titan-bg p-3"><MapPin size={19} className="shrink-0 text-titan-sub"/><div className="min-w-0"><p className="text-xs text-titan-sub">Campus</p><p className="truncate text-sm font-semibold text-titan-text">{campus}</p></div></div>
                        <div className="flex min-w-0 items-center gap-3 rounded-xl bg-titan-bg p-3"><MapPin size={19} className="shrink-0 text-titan-sub"/><div className="min-w-0"><p className="text-xs text-titan-sub">City</p><p className="truncate text-sm font-semibold text-titan-text">{city}</p></div></div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard icon={Layers} label="My Classes" value={myClasses.length} tone="accent" />
            <StatCard icon={Users} label="My Students" value={myStudentsCount} tone="accent" />
            <StatCard icon={FileText} label="Subjects Taught" value={subjects.length} tone="success" />
            <StatCard icon={ClipboardCheck} label="Pending Assignments" value={pendingAssignmentsCount} tone="warn" />
            <StatCard icon={HelpCircle} label="Upcoming Quizzes" value={upcomingQuizzes.length} tone="accent" />
            <StatCard icon={FileText} label="Total Assignments" value={assignments.length} tone="success" />
            <StatCard
              icon={CalendarCheck}
              label="Attendance Rate"
              value={sessionsRecorded ? `${attendancePct}%` : '-'}
              tone={attendancePct >= 85 ? 'success' : attendancePct >= 70 ? 'warn' : 'danger'}
              sub={sessionsRecorded ? `${sessionsRecorded} sessions recorded` : 'No sessions yet'}
            />
            <StatCard icon={Megaphone} label="Announcements" value={announcements.length} tone="accent" />
          </div>

          <div className="flex items-center gap-2 flex-wrap mb-6">
            <Button size="sm" onClick={() => navigate('/teacher/attendance')}>
              <CalendarCheck size={14} /> View Attendance
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/teacher/assignments')}>
              <FileText size={14} /> New Assignment
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/teacher/quizzes')}>
              <HelpCircle size={14} /> New Quiz
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/teacher/announcements')}>
              <Megaphone size={14} /> New Announcement
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
                      <div className="min-w-0">
                        <p className="text-sm text-titan-text truncate">{a.title}</p>
                        <p className="text-xs text-titan-sub">{a.subject?.name}</p>
                      </div>
                      <Badge tone={statusTone(a.status)}>{fmtDate(a.dueDate)}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <div className="px-5 py-4 border-b border-titan-border">
                <p className="text-sm font-semibold text-titan-text">Upcoming Quizzes</p>
              </div>
              {upcomingQuizzes.length === 0 ? (
                <EmptyState icon={HelpCircle} title="No upcoming quizzes" />
              ) : (
                <div className="divide-y divide-titan-border">
                  {upcomingQuizzes.map((q) => (
                    <div key={q._id} className="flex items-center justify-between px-5 py-3">
                      <div className="min-w-0">
                        <p className="text-sm text-titan-text truncate">{q.title}</p>
                        <p className="text-xs text-titan-sub">{q.subject?.name}</p>
                      </div>
                      <Badge tone={statusTone(q.status)}>{fmtDate(q.date)}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <Card className="mt-5">
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Recent Announcements</p>
            </div>
            {recentAnnouncements.length === 0 ? (
              <EmptyState icon={Megaphone} title="No announcements yet" />
            ) : (
              <div className="divide-y divide-titan-border">
                {recentAnnouncements.map((a) => (
                  <div key={a._id} className="px-5 py-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-titan-text">{a.title}</p>
                    </div>
                    <p className="text-xs mt-1 text-titan-sub">
                      {a.createdBy?.name || 'Unknown'} • {fmtDateTime(a.createdAt)}
                    </p>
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
