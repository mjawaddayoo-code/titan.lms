import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import * as notificationService from '../../services/notificationService.js';

const TYPE_TONE = {
  Registration: 'accent',
  FeeVoucher: 'warn',
  FeePayment: 'success',
  Attendance: 'accent',
  Event: 'accent',
  Announcement: 'gray',
  Exam: 'gray',
  Result: 'success',
};

const fmtDateTime = (d) => (d ? new Date(d).toLocaleString() : '-');

export default function AdminNotifications() {
  const [items, setItems] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationService.getAllNotifications(typeFilter ? { type: typeFilter } : {});
      setItems(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter]);

  return (
    <div>
      <SectionHeader
        title="Notification History"
        subtitle={loading ? 'Loading...' : `${items.length} notifications`}
        action={
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="max-w-[180px]">
            <option value="">All Types</option>
            {Object.keys(TYPE_TONE).map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        }
      />

      <Card>
        {loading ? (
          <LoadingState label="Loading notifications..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications yet" subtitle="Notifications appear here as students, teachers, fees, results, and events happen across the system." />
        ) : (
          <div className="divide-y divide-titan-border">
            {items.map((n) => (
              <div key={n._id} className="flex items-start justify-between gap-3 px-5 py-3.5 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-titan-text">{n.title}</p>
                    <Badge tone={TYPE_TONE[n.type] || 'gray'}>{n.type}</Badge>
                    {n.read && <Badge tone="success">Read</Badge>}
                  </div>
                  <p className="text-sm mt-0.5 text-titan-sub">{n.message}</p>
                  <p className="text-xs mt-1 text-titan-sub">
                    To: {n.user?.name || 'Unknown'} ({n.user?.role || '-'})
                  </p>
                </div>
                <span className="text-xs text-titan-sub whitespace-nowrap">{fmtDateTime(n.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
