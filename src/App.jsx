import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import RoleRoute from './routes/RoleRoute.jsx';
import HomeGate from './routes/HomeGate.jsx';
import { useAuth } from './hooks/useAuth.js';
import { getRoleDashboardPath } from './utils/roleHome.js';

import Login from './pages/auth/Login.jsx';
import ForcePasswordChange from './pages/auth/ForcePasswordChange.jsx';
import PublicRegistration from './pages/common/PublicRegistration.jsx';
import PublicResults from './pages/common/PublicResults.jsx';
import AdminApplications from './pages/admin/Applications.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminStudents from './pages/admin/Students.jsx';
import AdminTeachers from './pages/admin/Teachers.jsx';
import AdminReceptionists from './pages/admin/Receptionists.jsx';
import AdminClasses from './pages/admin/Classes.jsx';
import AdminCourses from './pages/admin/Courses.jsx';
import AdminAttendance from './pages/admin/Attendance.jsx';
import AdminVouchers from './pages/admin/Vouchers.jsx';
import AdminAnnouncements from './pages/admin/Announcements.jsx';
import AdminAssignments from './pages/admin/Assignments.jsx';
import AdminIdCards from './pages/admin/IdCards.jsx';
import AdminReports from './pages/admin/Reports.jsx';
import AdminFinance from './pages/admin/Finance.jsx';
import AdminNotifications from './pages/admin/Notifications.jsx';
import AdminSettings from './pages/admin/Settings.jsx';
import AdminMessages from './pages/admin/Messages.jsx';
import AdminResults from './pages/admin/Results.jsx';
import AdminSalaries from './pages/admin/Salaries.jsx';
import AdminAdmins from './pages/admin/Admins.jsx';

import TeacherDashboard from './pages/teacher/Dashboard.jsx';
import TeacherClasses from './pages/teacher/Classes.jsx';
import TeacherStudents from './pages/teacher/Students.jsx';
import TeacherAssignments from './pages/teacher/Assignments.jsx';
import TeacherQuizzes from './pages/teacher/Quizzes.jsx';
import TeacherAnnouncements from './pages/teacher/Announcements.jsx';
import TeacherAttendance from './pages/teacher/Attendance.jsx';
import TeacherIdCard from './pages/teacher/IdCard.jsx';
import TeacherSettings from './pages/teacher/Settings.jsx';

import StudentDashboard from './pages/student/Dashboard.jsx';
import StudentCourses from './pages/student/Courses.jsx';
import StudentAssignments from './pages/student/Assignments.jsx';
import StudentQuizzes from './pages/student/Quizzes.jsx';
import StudentAnnouncements from './pages/student/Announcements.jsx';
import StudentAttendance from './pages/student/Attendance.jsx';
import StudentIdCard from './pages/student/IdCard.jsx';
import StudentSettings from './pages/student/Settings.jsx';

import ReceptionDashboard from './pages/reception/Dashboard.jsx';
import ReceptionRegisterStudent from './pages/reception/RegisterStudent.jsx';
import ReceptionStudents from './pages/reception/Students.jsx';
import ReceptionTeachers from './pages/reception/Teachers.jsx';
import ReceptionSearchByCode from './pages/reception/SearchByCode.jsx';
import ReceptionAttendance from './pages/reception/Attendance.jsx';
import ReceptionMarkAttendance from './pages/reception/MarkAttendance.jsx';
import ReceptionQRAttendance from './pages/reception/QRAttendance.jsx';
import ReceptionIdCards from './pages/reception/IdCards.jsx';
import ReceptionVouchers from './pages/reception/Vouchers.jsx';
import ReceptionEvents from './pages/reception/Events.jsx';
import ReceptionSettings from './pages/reception/Settings.jsx';


function RoleHome() {
  const { role, logout } = useAuth();
  const target = getRoleDashboardPath(role);

  // An unrecognized role has no dashboard to send them to. Previously this
  // fell through to '*' -> Navigate('/') -> RoleHome -> same bad target,
  // looping forever and crashing the tab (React's "Maximum update depth
  // exceeded"). Force a clean logout instead so the person lands on
  // /login rather than a frozen page.
  React.useEffect(() => {
    if (!target) logout();
  }, [target, logout]);

  return <Navigate to={target || '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeGate />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<PublicRegistration />} />
      <Route path="/results" element={<PublicResults />} />
      <Route path="/admissions" element={<Navigate to="/register" replace />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/force-password-change" element={<ForcePasswordChange />} />
        <Route element={<DashboardLayout />}>
          <Route path="/home" element={<RoleHome />} />

          <Route element={<RoleRoute allowed={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/students" element={<AdminStudents />} />
            <Route path="/admin/applications" element={<AdminApplications />} />
            <Route path="/admin/teachers" element={<AdminTeachers />} />
            <Route path="/admin/receptionists" element={<AdminReceptionists />} />
            <Route path="/admin/classes" element={<AdminClasses />} />
            <Route path="/admin/courses" element={<AdminCourses />} />
            <Route path="/admin/subjects" element={<Navigate to="/admin/courses" replace />} />
            <Route path="/admin/assignments" element={<AdminAssignments />} />
            <Route path="/admin/attendance" element={<AdminAttendance />} />
            <Route path="/admin/fees" element={<AdminVouchers />} />
            <Route path="/admin/announcements" element={<AdminAnnouncements />} />
            <Route path="/admin/id-cards" element={<AdminIdCards />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="/admin/finance" element={<AdminFinance />} />
            <Route path="/admin/notifications" element={<AdminNotifications />} />
            <Route path="/admin/messages" element={<AdminMessages />} />
            <Route path="/admin/results" element={<AdminResults />} />
            <Route path="/admin/salaries" element={<AdminSalaries />} />
            <Route path="/admin/admins" element={<AdminAdmins />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>

          <Route element={<RoleRoute allowed={['teacher']} />}>
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/classes" element={<TeacherClasses />} />
            <Route path="/teacher/students" element={<TeacherStudents />} />
            <Route path="/teacher/assignments" element={<TeacherAssignments />} />
            <Route path="/teacher/quizzes" element={<TeacherQuizzes />} />
            <Route path="/teacher/attendance" element={<TeacherAttendance />} />
            <Route path="/teacher/announcements" element={<TeacherAnnouncements />} />
            <Route path="/teacher/id-card" element={<TeacherIdCard />} />
            <Route path="/teacher/settings" element={<TeacherSettings />} />
          </Route>

          <Route element={<RoleRoute allowed={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/courses" element={<StudentCourses />} />
            <Route path="/student/assignments" element={<StudentAssignments />} />
            <Route path="/student/quizzes" element={<StudentQuizzes />} />
            <Route path="/student/attendance" element={<StudentAttendance />} />
            <Route path="/student/announcements" element={<StudentAnnouncements />} />
            <Route path="/student/id-card" element={<StudentIdCard />} />
            <Route path="/student/settings" element={<StudentSettings />} />
          </Route>

          <Route element={<RoleRoute allowed={['receptionist']} />}>
            <Route path="/reception/dashboard" element={<ReceptionDashboard />} />
            <Route path="/reception/register-student" element={<ReceptionRegisterStudent />} />
            <Route path="/reception/applications" element={<AdminApplications />} />
            <Route path="/reception/courses" element={<AdminCourses />} />
            <Route path="/reception/students" element={<ReceptionStudents />} />
            <Route path="/reception/teachers" element={<ReceptionTeachers />} />
            <Route path="/reception/search" element={<ReceptionSearchByCode />} />
            <Route path="/reception/attendance" element={<ReceptionAttendance />} />
            <Route path="/reception/mark-attendance" element={<ReceptionMarkAttendance />} />
            <Route path="/reception/qr-attendance" element={<ReceptionQRAttendance />} />
            <Route path="/reception/id-cards" element={<ReceptionIdCards />} />
            <Route path="/reception/vouchers" element={<ReceptionVouchers />} />
            <Route path="/reception/events" element={<ReceptionEvents />} />
            <Route path="/reception/settings" element={<ReceptionSettings />} />
          </Route>


        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
