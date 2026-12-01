import React, { useEffect, useState } from 'react';
import { Zap, CheckCircle2, Undo2 } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Input from '../../components/common/Input.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as salaryService from '../../services/salaryService.js';

const currentMonthLabel = () =>
  new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

export default function Salaries() {
  const toast = useToast();
  const [month, setMonth] = useState(currentMonthLabel());
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [genAmount, setGenAmount] = useState('');
  const [generating, setGenerating] = useState(false);
  const [payingId, setPayingId] = useState(null);

  const load = async (m = month) => {
    setLoading(true);
    setError(null);
    try {
      const res = await salaryService.getSalaries(m ? { month: m } : {});
      setSalaries(res.items);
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

  const handleGenerate = async () => {
    if (!month.trim() || !(Number(genAmount) > 0)) {
      toast('Enter the pay period and a default salary amount', 'error');
      return;
    }
    setGenerating(true);
    try {
      const res = await salaryService.generateSalariesForMonth({ month: month.trim(), amount: Number(genAmount) });
      toast(`${res.createdCount} salary row(s) generated${res.skippedCount ? `, ${res.skippedCount} already existed` : ''}`);
      await load(month.trim());
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleMarkPaid = async (row) => {
    setPayingId(row._id);
    try {
      await salaryService.markSalaryPaid(row._id);
      toast(`Marked ${row.teacher?.name}'s salary as paid`);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPayingId(null);
    }
  };

  const handleUnpay = async (row) => {
    setPayingId(row._id);
    try {
      await salaryService.markSalaryUnpaid(row._id);
      toast('Reverted to unpaid');
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPayingId(null);
    }
  };

  const paidCount = salaries.filter((s) => s.status === 'Paid').length;

  return (
    <div>
      <SectionHeader
        title="Teacher Salaries"
        subtitle={loading ? 'Loading...' : `${salaries.length} record(s) for ${month || 'all periods'} \u00b7 ${paidCount} paid`}
      />

      <Card className="p-4 mb-5 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px]">
          <Input
            label="Pay Period"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            placeholder="e.g. August 2026"
          />
        </div>
        <div className="w-40">
          <Input
            label="Default Amount"
            type="number"
            value={genAmount}
            onChange={(e) => setGenAmount(e.target.value)}
            placeholder="e.g. 45000"
          />
        </div>
        <Button onClick={handleGenerate} loading={generating}>
          <Zap size={15} /> Generate Payroll
        </Button>
        <Button variant="outline" onClick={() => load(month)}>View</Button>
      </Card>

      <Card>
        {loading ? (
          <LoadingState label="Loading salaries..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => load()} />
        ) : salaries.length === 0 ? (
          <EmptyState title="No salary records for this period" subtitle="Use Generate Payroll above to create a row for every teacher." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-titan-border text-left text-xs text-titan-sub">
                <th className="px-4 py-3">Teacher</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Paid On</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {salaries.map((row) => (
                <tr key={row._id} className="border-b border-titan-border last:border-0">
                  <td className="px-4 py-3 font-medium text-titan-text">{row.teacher?.name}</td>
                  <td className="px-4 py-3 text-titan-sub">{row.teacher?.subject}</td>
                  <td className="px-4 py-3 text-titan-text">Rs. {row.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone(row.status)}>{row.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-titan-sub">
                    {row.paidDate ? new Date(row.paidDate).toLocaleDateString() : '\u2014'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {row.status === 'Paid' ? (
                      <Button variant="outline" size="sm" loading={payingId === row._id} onClick={() => handleUnpay(row)}>
                        <Undo2 size={13} /> Undo
                      </Button>
                    ) : (
                      <Button size="sm" loading={payingId === row._id} onClick={() => handleMarkPaid(row)}>
                        <CheckCircle2 size={13} /> Mark Paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
