import React, { useEffect, useState } from 'react';
import { Upload, FileDown } from 'lucide-react';
import api from '../../services/api.js';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as resultService from '../../services/resultService.js';

export default function Results() {
  const toast = useToast();
  const [entryApplicants, setEntryApplicants] = useState([]);
  const [entryBusy, setEntryBusy] = useState('');
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const entryRes = await api.get('/results/entry-test-applicants');
      setEntryApplicants(entryRes.data.items || []);
    } catch (err) {
      toast(err?.response?.data?.message || err.message || 'Could not load entry-test applicants', 'error');
      setEntryApplicants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const publishEntryOutcome = async (applicant, outcome) => {
    const label = outcome === 'pass' ? 'Pass and automatically approve' : 'Fail and automatically reject';
    if (!window.confirm(`${label} ${applicant.name}? This will publish the entry-test result.`)) return;
    setEntryBusy(applicant._id);
    try {
      await api.post(`/results/entry-test-applicants/${applicant._id}/publish`, { outcome });
      if (outcome === 'pass') {
        if (applicant.status !== 'approved') await api.patch(`/admissions/applications/${applicant._id}/review`, { action: 'approve' });
      } else if (applicant.status !== 'rejected') {
        await api.patch(`/admissions/applications/${applicant._id}/review`, { action: 'reject', reason: 'Did not pass the entry test.' });
      }
      toast(outcome === 'pass' ? 'Entry test passed; application approved.' : 'Entry test failed; application rejected.');
      const entryRes = await api.get('/results/entry-test-applicants');
      setEntryApplicants(entryRes.data.items || []);
    } catch (err) {
      toast(err?.response?.data?.message || err.message || 'Could not publish entry-test result', 'error');
    } finally {
      setEntryBusy('');
    }
  };

  const downloadTemplate = () => {
    const csv = 'rollNumber,subject,obtained,total,grade,term,session\n000001,Web Development,85,100,A,Final Term,2026\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'titan-results-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImporting(true);
    try {
      const report = await resultService.importResultsFile(file);
      toast(`Imported ${report.imported} result rows${report.skipped ? `; ${report.skipped} skipped` : ''}`, report.skipped ? 'error' : 'success');
    } catch (err) {
      toast(err.message || 'Could not import results file', 'error');
    } finally {
      setImporting(false);
    }
  };

  const recordedCount = entryApplicants.filter((a) => ['pass', 'fail'].includes(a.entryTestResult)).length;

  return (
    <div>
      <SectionHeader
        title="Results"
        subtitle={loading ? 'Loading...' : `${recordedCount} results recorded`}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" onClick={downloadTemplate}><FileDown size={15} /> CSV Template</Button>
            <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-titan-border px-3 py-2 text-sm font-semibold hover:bg-slate-50 ${importing ? 'opacity-60 pointer-events-none' : ''}`}>
              <Upload size={15} /> {importing ? 'Uploading...' : 'Upload CSV / Excel'}
              <input type="file" accept=".csv,.xlsx,.xls" className="hidden" disabled={importing} onChange={handleImportFile} />
            </label>
          </div>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-b border-titan-border p-4">
          <h2 className="font-bold text-titan-text">Entry Test Results — New Applicants</h2>
          <p className="mt-1 text-xs text-titan-sub">Only registration applicants appear here. Publishing Pass approves the application; Fail rejects it.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-titan-sub">
                <th className="px-5 py-3">Applicant</th>
                <th className="px-5 py-3">Registration / Roll No.</th>
                <th className="px-5 py-3">Result</th>
                <th className="px-5 py-3">Application</th>
                <th className="px-5 py-3 text-right">Publish</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-5 py-5 text-center text-titan-sub">Loading applicants...</td></tr>
              ) : entryApplicants.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-5 text-center text-titan-sub">No registration applicants found.</td></tr>
              ) : entryApplicants.map((a) => (
                <tr key={a._id} className="border-t border-titan-border">
                  <td className="px-5 py-3 font-medium">{a.name}</td>
                  <td className="px-5 py-3 font-mono">{a.entryTestRollNumber || a.applicationNo || '—'}</td>
                  <td className="px-5 py-3">{a.entryTestResult === 'pass' ? 'Pass' : a.entryTestResult === 'fail' ? 'Fail' : 'Not published'}</td>
                  <td className="px-5 py-3 capitalize">{a.status}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button disabled={!!entryBusy || ['pass', 'fail'].includes(a.entryTestResult)} onClick={() => publishEntryOutcome(a, 'pass')} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{entryBusy === a._id ? 'Saving…' : 'Pass'}</button>
                      <button disabled={!!entryBusy || ['pass', 'fail'].includes(a.entryTestResult)} onClick={() => publishEntryOutcome(a, 'fail')} className="rounded-lg bg-rose-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Fail</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
