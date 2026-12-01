import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as subjectService from '../../services/subjectService.js';

// Courses module was removed - students now see the Subjects taught in
// their own class instead (Subject already carries teacher + classes).
export default function Courses() {
  const { user } = useAuth();
  const myClassId = user.student?.class?._id || user.student?.class;

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await subjectService.getSubjects();
      const mine = res.items.filter((s) =>
        (s.classes || []).some((c) => (c._id || c) === myClassId)
      );
      setSubjects(mine);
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

  return (
    <div>
      <SectionHeader title="My Subjects" subtitle={loading ? 'Loading...' : `${subjects.length} subjects`} />

      {loading ? (
        <Card><LoadingState label="Loading subjects..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : subjects.length === 0 ? (
        <Card><EmptyState icon={BookOpen} title="No subjects yet" subtitle="Subjects assigned to your class will show up here." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {subjects.map((s) => (
            <Card key={s._id} className="overflow-hidden">
              <div className="border-b border-titan-border p-5">
                <div className="mb-4 flex items-start justify-between gap-3"><div className="rounded-xl bg-titan-accentSoft p-3"><BookOpen size={22} className="text-titan-accent" /></div><span className="rounded-full bg-titan-accentSoft px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-titan-accent">Active</span></div>
                <p className="text-lg font-bold leading-snug text-titan-text">{s.name}</p>
                <p className="mt-1 text-xs text-titan-sub">{s.code || 'Course subject'}</p>
              </div>
              <div className="space-y-3 p-5">
                <div className="flex items-center gap-3 rounded-xl bg-titan-bg p-3"><div className="rounded-lg bg-titan-card p-2 text-titan-accent"><BookOpen size={16}/></div><div><p className="text-[11px] uppercase tracking-wide text-titan-sub">Instructor</p><p className="text-sm font-semibold text-titan-text">{s.teacher?.name || 'To be assigned'}</p></div></div>
                <p className="text-xs leading-5 text-titan-sub">This subject is assigned to your enrolled class. Check with your instructor for the latest schedule and learning materials.</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
