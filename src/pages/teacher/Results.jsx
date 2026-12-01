import React, { useEffect, useState } from 'react';
import { Plus, Award, Pencil, Search, Printer } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Select from '../../components/common/Select.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ResultFormModal from '../../components/results/ResultFormModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useTableControls } from '../../hooks/useTableControls.js';
import * as resultService from '../../services/resultService.js';
import * as teacherService from '../../services/teacherService.js';
import * as subjectService from '../../services/subjectService.js';
import * as examService from '../../services/examService.js';
import Marksheet from '../../components/results/Marksheet.jsx';

export default function Results() {
  const toast = useToast();

  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [classFilter, setClassFilter] = useState('');

  const [formModal, setFormModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const [marksheetStudent, setMarksheetStudent] = useState('');
  const [marksheetTerm, setMarksheetTerm] = useState('Final Term');
  const [marksheet, setMarksheet] = useState(null);
  const [showMarksheet, setShowMarksheet] = useState(false);
  const [loadingMarksheet, setLoadingMarksheet] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resultsRes, studentsRes, classesRes, subjectsRes, examsRes] = await Promise.all([
        resultService.getResults(classFilter ? { classId: classFilter } : {}),
        teacherService.getMyStudents(),
        teacherService.getMyClasses(),
        subjectService.getSubjects(),
        examService.getExams(classFilter ? { classId: classFilter } : {}),
      ]);
      setResults(resultsRes.items);
      setStudents(studentsRes.items);
      setClasses(classesRes.items);
      setSubjects(subjectsRes.items);
      setExams(examsRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classFilter]);

  const { query, setQuery, page, setPage, totalPages, paged } = useTableControls(results, [], 8);
  const filteredByName = query
    ? paged.filter((r) => (r.student?.name || '').toLowerCase().includes(query.toLowerCase()))
    : paged;

  const viewMarksheet = async (studentId, term) => {
    setLoadingMarksheet(true);
    setShowMarksheet(true);
    try {
      const res = await resultService.getMarksheet({ studentId, term });
      setMarksheet(res.item);
    } catch (err) {
      toast(err.message, 'error');
      setShowMarksheet(false);
    } finally {
      setLoadingMarksheet(false);
    }
  };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await resultService.createResult(payload);
        toast('Result added');
      } else {
        await resultService.updateResult(formModal.data._id, payload);
        toast('Result updated');
      }
      setFormModal(null);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Results"
        subtitle={loading ? 'Loading...' : `${results.length} results for your classes`}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={marksheetStudent} onChange={(e) => setMarksheetStudent(e.target.value)} className="w-44">
              <option value="">Select student...</option>
              {students.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.studentId || String(s.roll ?? '').padStart(6, '0')})</option>)}
            </Select>
            <Select value={marksheetTerm} onChange={(e) => setMarksheetTerm(e.target.value)} className="w-32">
              <option value="Mid Term">Mid Term</option>
              <option value="Final Term">Final Term</option>
            </Select>
            <Button
              variant="outline"
              disabled={!marksheetStudent}
              onClick={() => viewMarksheet(marksheetStudent, marksheetTerm)}
            >
              <Printer size={15} /> Marksheet
            </Button>
            <Button onClick={() => setFormModal({ mode: 'add' })} disabled={classes.length === 0 && !loading}>
              <Plus size={15} /> Add Result
            </Button>
          </div>
        }
      />

      <Card>
        {loading ? (
          <LoadingState label="Loading results..." />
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
                  placeholder="Search by student name..."
                  className="bg-transparent outline-none text-sm w-full"
                />
              </div>
              <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="max-w-[160px]">
                <option value="">All My Classes</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Select>
            </div>

            {filteredByName.length === 0 ? (
              <EmptyState icon={Award} title="No results found" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-titan-sub">
                      {['Student', 'Class', 'Subject', 'Exam', 'Term', 'Score', 'Grade', ''].map((h) => (
                        <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredByName.map((r) => (
                      <tr key={r._id} className="border-t hover:bg-slate-50 border-titan-border">
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{r.student?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{r.class?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{r.subject?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{r.exam?.title || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{r.term || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{r.obtained}/{r.total}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text font-medium">{r.grade}</td>
                        <td className="px-5 py-3">
                          <button onClick={() => setFormModal({ mode: 'edit', data: r })} className="p-1.5 rounded-lg hover:bg-slate-100">
                            <Pencil size={13} className="text-titan-sub" />
                          </button>
                        </td>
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

      <ResultFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        students={students}
        classes={classes}
        subjects={subjects}
        exams={exams}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      {showMarksheet && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8 bg-slate-900/50 print:bg-white print:p-0">
          <div className="w-full max-w-2xl">
            <div className="flex justify-end gap-2 mb-3 print:hidden">
              <Button size="sm" onClick={() => window.print()} disabled={loadingMarksheet}><Printer size={14} /> Print</Button>
              <Button size="sm" variant="outline" onClick={() => setShowMarksheet(false)}>Close</Button>
            </div>
            <div id="printable-area" className="rounded-2xl bg-white p-6 sm:p-8 shadow-xl print:shadow-none print:rounded-none print:p-0">
              {loadingMarksheet ? <LoadingState label="Building marksheet..." /> : <Marksheet marksheet={marksheet} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
