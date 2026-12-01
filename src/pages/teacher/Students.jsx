import React, { useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StudentProfileModal from '../../components/students/StudentProfileModal.jsx';
import { useTableControls } from '../../hooks/useTableControls.js';
import * as teacherService from '../../services/teacherService.js';

export default function Students() {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewing, setViewing] = useState(null);

  const { query, setQuery, page, setPage, totalPages, paged } = useTableControls(
    students,
    ['name', 'roll', 'email'],
    8
  );

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [classesRes, studentsRes] = await Promise.all([
        teacherService.getMyClasses(),
        teacherService.getMyStudents(classId ? { classId } : {}),
      ]);
      setClasses(classesRes.items);
      setStudents(studentsRes.items);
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

  return (
    <div>
      <SectionHeader title="My Students" subtitle={loading ? 'Loading...' : `${students.length} students across your classes`} />

      <Card>
        {loading ? (
          <LoadingState label="Loading students..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <>
            <div className="flex items-center gap-3 p-4 border-b border-titan-border flex-wrap">
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 flex-1 min-w-[200px] bg-titan-bg border border-titan-border">
                <Search size={14} className="text-titan-sub" />
                <input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="Search students..."
                  className="bg-transparent outline-none text-sm w-full"
                />
              </div>
              <Select value={classId} onChange={(e) => setClassId(e.target.value)} className="max-w-[160px]">
                <option value="">All My Classes</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Select>
            </div>

            {paged.length === 0 ? (
              <EmptyState icon={Users} title="No students found" subtitle="Try adjusting your search or class filter." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-titan-sub">
                      {['Student', 'Roll No.', 'Class', 'Email', 'Status'].map((h) => (
                        <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((s) => (
                      <tr key={s._id} className="border-t border-titan-border hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={s.name} size={30} photo={s.photo} />
                            <button onClick={() => setViewing(s)} className="font-medium hover:underline whitespace-nowrap text-titan-text">
                              {s.name}
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.studentId || String(s.roll ?? '').padStart(6, '0')}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.class?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.email}</td>
                        <td className="px-5 py-3"><Badge tone={statusTone(s.status)}>{s.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </Card>

      <StudentProfileModal open={!!viewing} student={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}
