import React, { useEffect, useState } from 'react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import AttendanceStatusPicker from '../../components/attendance/AttendanceStatusPicker.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as classService from '../../services/classService.js';
import * as studentService from '../../services/studentService.js';
import * as attendanceService from '../../services/attendanceService.js';

const todayStr = () => new Date().toISOString().slice(0, 10);

// Manual (non-QR) attendance marking for the front desk. School attendance
// is taken once per day, in the morning - so this deliberately has no
// per-subject/per-period selector, just Class + Date, exactly one status
// per student per day (Present / Absent / Leave). Only Receptionist and
// Admin can reach this screen/endpoint - see backend/routes/attendanceRoutes.js.
export default function ReceptionMarkAttendance() {
  const toast = useToast();

  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(todayStr());

  const [loadingClasses, setLoadingClasses] = useState(true);
  const [classesError, setClassesError] = useState(null);

  const [roster, setRoster] = useState([]);
  const [marks, setMarks] = useState({});
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [rosterError, setRosterError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoadingClasses(true);
      setClassesError(null);
      try {
        const res = await classService.getClasses();
        setClasses(res.items);
        if (res.items.length) setClassId(res.items[0]._id);
      } catch (err) {
        setClassesError(err.message);
      } finally {
        setLoadingClasses(false);
      }
    };
    load();
  }, []);

  const loadRoster = async () => {
    if (!classId) return;
    setLoadingRoster(true);
    setRosterError(null);
    try {
      const [studentsRes, historyRes] = await Promise.all([
        studentService.getStudents({ classId }),
        attendanceService.getAttendanceHistory({ classId, from: date, to: date }),
      ]);
      setRoster(studentsRes.items);
      const existing = {};
      historyRes.items.forEach((session) => {
        session.records.forEach((r) => {
          if (r.student) existing[r.student._id] = r.status;
        });
      });
      setMarks(existing);
    } catch (err) {
      setRosterError(err.message);
    } finally {
      setLoadingRoster(false);
    }
  };

  useEffect(() => {
    loadRoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, date]);

  const setMark = (studentId, status) => setMarks((prev) => ({ ...prev, [studentId]: status }));

  const markAll = (status) => {
    const next = {};
    roster.forEach((s) => {
      next[s._id] = status;
    });
    setMarks(next);
  };

  const handleSave = async () => {
    const entries = Object.entries(marks).map(([studentId, status]) => ({ studentId, status }));
    if (!entries.length) {
      toast('Mark at least one student first', 'error');
      return;
    }
    setSaving(true);
    try {
      await attendanceService.markAttendance({ classId, date, entries });
      toast('Attendance saved — one record per student for the day');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loadingClasses) {
    return (
      <div>
        <SectionHeader title="Mark Attendance" subtitle="Select a class and date to begin" />
        <Card className="p-6"><LoadingState label="Loading classes..." /></Card>
      </div>
    );
  }

  if (classesError) {
    return (
      <div>
        <SectionHeader title="Mark Attendance" subtitle="Select a class and date to begin" />
        <Card className="p-6"><ErrorState message={classesError} /></Card>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader title="Mark Attendance" subtitle="One record per student per day — taken once in the morning" />
      <Card className="p-5 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Class" value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </Select>
          <Input label="Date" type="date" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />
        </div>
        {roster.length > 0 && (
          <div className="flex gap-2 mt-4">
            <span className="text-xs text-titan-sub self-center mr-1">Quick fill:</span>
            <Button size="sm" variant="outline" onClick={() => markAll('Present')}>All Present</Button>
            <Button size="sm" variant="outline" onClick={() => markAll('Absent')}>All Absent</Button>
          </div>
        )}
      </Card>

      {loadingRoster ? (
        <Card className="p-6"><LoadingState label="Loading roster..." /></Card>
      ) : rosterError ? (
        <Card className="p-6"><ErrorState message={rosterError} onRetry={loadRoster} /></Card>
      ) : roster.length === 0 ? (
        <Card className="p-6"><EmptyState title="No students in this class yet" /></Card>
      ) : (
        <Card>
          <div className="divide-y divide-titan-border">
            {roster.map((s) => (
              <div key={s._id} className="flex items-center justify-between px-5 py-3 flex-wrap gap-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={s.name} size={30} />
                  <div>
                    <p className="text-sm font-medium text-titan-text">{s.name}</p>
                    <p className="text-xs text-titan-sub">Roll {s.roll}</p>
                  </div>
                </div>
                <AttendanceStatusPicker value={marks[s._id]} onChange={(status) => setMark(s._id, status)} />
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-titan-border flex justify-end">
            <Button onClick={handleSave} loading={saving}>Save Attendance</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
