import React, { useEffect, useState } from 'react';
import { Award, Printer } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import * as resultService from '../../services/resultService.js';
import Button from '../../components/common/Button.jsx';
import Select from '../../components/common/Select.jsx';
import Marksheet from '../../components/results/Marksheet.jsx';

export default function Results() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [term, setTerm] = useState('Final Term');
  const [marksheet, setMarksheet] = useState(null);
  const [showMarksheet, setShowMarksheet] = useState(false);
  const [loadingMarksheet, setLoadingMarksheet] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await resultService.getResults();
      setResults(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const viewMarksheet = async () => {
    setLoadingMarksheet(true);
    setShowMarksheet(true);
    try {
      const res = await resultService.getMarksheet({ term });
      setMarksheet(res.item);
    } catch (err) {
      setShowMarksheet(false);
    } finally {
      setLoadingMarksheet(false);
    }
  };

  const avgPct = results.length
    ? Math.round((results.reduce((s, r) => s + r.obtained / r.total, 0) / results.length) * 100)
    : 0;

  return (
    <div>
      <SectionHeader
        title="My Results"
        subtitle="view only"
        action={
          <div className="flex items-center gap-2">
            <Select value={term} onChange={(e) => setTerm(e.target.value)} className="w-36">
              <option value="Mid Term">Mid Term</option>
              <option value="Final Term">Final Term</option>
            </Select>
            <Button size="sm" onClick={viewMarksheet}><Printer size={14} /> View Marksheet</Button>
          </div>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading your results..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mb-5 max-w-md">
            <StatCard icon={Award} label="Results Recorded" value={results.length} />
            <StatCard icon={Award} label="Average Score" value={`${avgPct}%`} tone={avgPct >= 70 ? 'success' : avgPct >= 50 ? 'warn' : 'danger'} />
          </div>

          <Card>
            {results.length === 0 ? (
              <EmptyState icon={Award} title="No results yet" subtitle="Your results will show up here once teachers record them." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-titan-sub">
                      {['Subject', 'Exam', 'Term', 'Score', 'Grade'].map((h) => (
                        <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr key={r._id} className="border-t hover:bg-slate-50 border-titan-border">
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{r.subject?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{r.exam?.title || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{r.term || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{r.obtained}/{r.total}</td>
                        <td className="px-5 py-3"><Badge tone={statusTone(r.grade)}>{r.grade}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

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
