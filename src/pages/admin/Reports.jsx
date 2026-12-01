import React, { useEffect, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Input from '../../components/common/Input.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as reportService from '../../services/reportService.js';
import * as classService from '../../services/classService.js';
import * as subjectService from '../../services/subjectService.js';

export default function Reports() {
  const toast = useToast();

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [report, setReport] = useState(null);
  const [loadingSetup, setLoadingSetup] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadSetup = async () => {
      setLoadingSetup(true);
      try {
        const [classesRes, subjectsRes] = await Promise.all([classService.getClasses(), subjectService.getSubjects()]);
        setClasses(classesRes.items);
        setSubjects(subjectsRes.items);
        if (classesRes.items.length) setClassId(classesRes.items[0]._id);
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        setLoadingSetup(false);
      }
    };
    loadSetup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runReport = async () => {
    if (!classId) return;
    setLoadingReport(true);
    setError(null);
    try {
      const params = { classId };
      if (subjectId) params.subjectId = subjectId;
      if (from) params.from = from;
      if (to) params.to = to;
      const res = await reportService.getReport(params);
      setReport(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingReport(false);
    }
  };

  useEffect(() => {
    if (classId) runReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  const exportCsv = () => {
    if (!report) return;
    const rows = [['Student', 'Subject', 'Exam', 'Obtained', 'Total', 'Grade']];
    report.results.forEach((r) => rows.push([r.student?.name || '', r.subject?.name || '', r.exam?.title || '', r.obtained, r.total, r.grade]));
    const csv = rows.map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <SectionHeader
        title="Reports"
        subtitle="Combined attendance & results report for a class"
        action={
          report && (
            <button onClick={exportCsv} className="inline-flex items-center gap-1.5 text-xs font-medium text-titan-accent">
              <Download size={14} /> Export CSV
            </button>
          )
        }
      />

      <Card className="p-5 mb-5">
        {loadingSetup ? (
          <LoadingState label="Loading classes..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Select label="Class" value={classId} onChange={(e) => setClassId(e.target.value)}>
              {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </Select>
            <Select label="Subject (optional, results only)" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">All Subjects</option>
              {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </Select>
            <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        )}
        <div className="flex justify-end mt-3">
          <button onClick={runReport} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-titan-accent text-white">
            Run Report
          </button>
        </div>
      </Card>

      {loadingReport ? (
        <Card><LoadingState label="Generating report..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={runReport} /></Card>
      ) : !report ? (
        <Card><EmptyState icon={BarChart3} title="Select a class to see its report" /></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Attendance Sessions</p>
              <p className="text-xs mt-0.5 text-titan-sub">{report.attendanceSessions.length} sessions in range</p>
            </div>
            {report.attendanceSessions.length === 0 ? (
              <EmptyState title="No attendance sessions" subtitle="No sessions were recorded for these filters." />
            ) : (
              <div className="divide-y divide-titan-border max-h-96 overflow-y-auto">
                {report.attendanceSessions.map((s) => {
                  const present = s.records.filter((r) => r.status === 'Present').length;
                  return (
                    <div key={s._id} className="flex items-center justify-between px-5 py-3">
                      <div>
                        <p className="text-sm text-titan-text">{s.date}</p>
                        <p className="text-xs text-titan-sub">{s.class?.name || '-'}</p>
                      </div>
                      <p className="text-xs text-titan-sub">{present}/{s.records.length} present</p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Results</p>
              <p className="text-xs mt-0.5 text-titan-sub">{report.results.length} results in range</p>
            </div>
            {report.results.length === 0 ? (
              <EmptyState title="No results" subtitle="No results were recorded for these filters." />
            ) : (
              <div className="divide-y divide-titan-border max-h-96 overflow-y-auto">
                {report.results.map((r) => (
                  <div key={r._id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm text-titan-text">{r.student?.name || '-'}</p>
                      <p className="text-xs text-titan-sub">{r.subject?.name || '-'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-titan-sub">{r.obtained}/{r.total}</span>
                      <Badge tone={statusTone(r.grade)}>{r.grade}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
