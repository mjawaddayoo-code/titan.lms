import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { Wallet, CheckCircle2, AlertCircle, Users, UserX, Receipt } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import * as financeService from '../../services/financeService.js';
import { formatCurrency } from '../../utils/currency.js';

const COLORS = { border: '#E2E8F0', sub: '#64748B', accent: '#4F46E5', success: '#16A34A' };
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
const fmtDateTime = (d) => (d ? new Date(d).toLocaleString() : '-');

export default function AdminFinance() {
  const [today, setToday] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [todayRes, historyRes] = await Promise.all([
        financeService.getTodayFinance(),
        financeService.getFinanceHistory({ days: 14 }),
      ]);
      setToday(todayRes);
      setHistory(historyRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const chartData = [...history].reverse().map((h) => ({
    date: fmtDate(h.date),
    Received: h.totalReceived,
    Due: h.totalDue,
  }));

  return (
    <div>
      <SectionHeader title="Finance" subtitle="Today's fee collection and daily history - full financial view (admin only)" />

      {loading ? (
        <Card><LoadingState label="Loading finance data..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : (
        <>
          <p className="text-xs font-semibold uppercase tracking-wide mb-3 text-titan-sub">Today's Summary</p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <StatCard icon={Wallet} label="Total Fees Due Today" value={formatCurrency(today.totalDue)} tone="accent" />
            <StatCard icon={CheckCircle2} label="Received Today" value={formatCurrency(today.totalReceived)} tone="success" />
            <StatCard icon={AlertCircle} label="Remaining" value={formatCurrency(today.remaining)} tone={today.remaining > 0 ? 'warn' : 'success'} />
            <StatCard icon={Users} label="Students Who Paid" value={today.studentsPaidCount} tone="success" />
            <StatCard icon={UserX} label="Students With Pending Payment" value={today.studentsPendingCount} tone="warn" />
            <StatCard icon={Receipt} label="Transactions" value={today.transactionCount} tone="accent" />
          </div>

          {history.length > 0 && (
            <Card className="p-5 mb-6">
              <p className="text-sm font-semibold mb-4 text-titan-text">Due vs Received (last 14 days)</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData}>
                  <CartesianGrid stroke={COLORS.border} vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 12 }} />
                  <Bar dataKey="Due" fill={COLORS.accent} radius={[6, 6, 0, 0]} barSize={14} />
                  <Bar dataKey="Received" fill={COLORS.success} radius={[6, 6, 0, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          <Card className="mb-6">
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Daily Finance History</p>
            </div>
            {history.length === 0 ? (
              <EmptyState icon={Wallet} title="No financial activity recorded yet" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-titan-sub">
                      {['Date', 'Due', 'Received', 'Remaining', 'Paid', 'Pending'].map((h) => (
                        <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr key={h.date} className="border-t border-titan-border">
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{fmtDate(h.date)}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{formatCurrency(h.totalDue)}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-success">{formatCurrency(h.totalReceived)}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{formatCurrency(h.remaining)}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{h.studentsPaidCount}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{h.studentsPendingCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card>
            <div className="px-5 py-4 border-b border-titan-border">
              <p className="text-sm font-semibold text-titan-text">Today's Transactions</p>
            </div>
            {today.transactions.length === 0 ? (
              <EmptyState icon={Receipt} title="No payments received today yet" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-titan-sub">
                      {['Student', 'Class', 'Amount', 'Method', 'Receipt', 'Received By', 'Time'].map((h) => (
                        <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {today.transactions.map((t) => (
                      <tr key={t._id} className="border-t border-titan-border">
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{t.student?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{t.student?.class?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-text">{formatCurrency(t.amount)}</td>
                        <td className="px-5 py-3 whitespace-nowrap"><Badge tone="accent">{t.method}</Badge></td>
                        <td className="px-5 py-3 whitespace-nowrap font-mono text-titan-sub">{t.receiptNo}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{t.receivedBy?.name || '-'}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{fmtDateTime(t.paidAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
