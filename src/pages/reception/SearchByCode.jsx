import React, { useState } from 'react';
import { Search as SearchIcon, ScanLine, GraduationCap, Users } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StudentProfileModal from '../../components/students/StudentProfileModal.jsx';
import TeacherProfileModal from '../../components/teachers/TeacherProfileModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as receptionService from '../../services/receptionService.js';

export default function SearchByCode() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState(null); // raw response
  const [viewingStudent, setViewingStudent] = useState(null);
  const [viewingTeacher, setViewingTeacher] = useState(null);

  const runSearch = async (e) => {
    e?.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await receptionService.search(q.trim());
      setResult(res);
      if (res.mode === 'exact' && res.type === 'student') setViewingStudent(res.item);
      if (res.mode === 'exact' && res.type === 'teacher') setViewingTeacher(res.item);
    } catch (err) {
      toast(err.message, 'error');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const listStudents = result?.mode === 'list' ? result.students : [];
  const listTeachers = result?.mode === 'list' ? result.teachers : [];
  const noResults = searched && !loading && result?.mode === 'list' && listStudents.length === 0 && listTeachers.length === 0;

  return (
    <div>
      <SectionHeader title="Search by Card Code" subtitle="Look up a student or teacher by their printed card code, name, or phone number" />

      <Card className="p-5 mb-5">
        <form onSubmit={runSearch} className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 rounded-lg px-3 py-2.5 flex-1 min-w-[240px] bg-titan-bg border border-titan-border">
            <ScanLine size={16} className="text-titan-sub" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. 000001, T012, a name, or a phone number"
              className="bg-transparent outline-none text-sm w-full"
            />
          </div>
          <Button type="submit" loading={loading}><SearchIcon size={14} /> Search</Button>
        </form>
      </Card>

      {loading ? (
        <Card><LoadingState label="Searching..." /></Card>
      ) : noResults ? (
        <Card><EmptyState icon={SearchIcon} title="No matches found" subtitle={`Nothing matched "${q}".`} /></Card>
      ) : result?.mode === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card>
            <div className="px-5 py-4 border-b border-titan-border flex items-center gap-2">
              <Users size={15} className="text-titan-sub" /><p className="text-sm font-semibold text-titan-text">Students ({listStudents.length})</p>
            </div>
            <div className="divide-y divide-titan-border">
              {listStudents.map((s) => (
                <button key={s._id} onClick={() => setViewingStudent(s)} className="w-full flex items-center gap-2.5 px-5 py-3 hover:bg-slate-50 text-left">
                  <Avatar name={s.name} size={30} photo={s.photo} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate text-titan-text">{s.name}</p>
                    <p className="text-xs text-titan-sub">{s.studentId} • {s.class?.name}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
          <Card>
            <div className="px-5 py-4 border-b border-titan-border flex items-center gap-2">
              <GraduationCap size={15} className="text-titan-sub" /><p className="text-sm font-semibold text-titan-text">Teachers ({listTeachers.length})</p>
            </div>
            <div className="divide-y divide-titan-border">
              {listTeachers.map((t) => (
                <button key={t._id} onClick={() => setViewingTeacher(t)} className="w-full flex items-center gap-2.5 px-5 py-3 hover:bg-slate-50 text-left">
                  <Avatar name={t.name} size={30} photo={t.photo} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate text-titan-text">{t.name}</p>
                    <p className="text-xs text-titan-sub">{t.teacherId} • {t.subject}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      <StudentProfileModal open={!!viewingStudent} student={viewingStudent} onClose={() => setViewingStudent(null)} />
      <TeacherProfileModal open={!!viewingTeacher} teacher={viewingTeacher} onClose={() => setViewingTeacher(null)} />
    </div>
  );
}
