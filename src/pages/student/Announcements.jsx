import React, { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import * as announcementService from '../../services/announcementService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleString() : '');

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await announcementService.getAnnouncements();
      setAnnouncements(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <SectionHeader title="Announcements" subtitle="Updates from your school" />

      {loading ? (
        <Card><LoadingState label="Loading announcements..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : announcements.length === 0 ? (
        <Card><EmptyState icon={Megaphone} title="No announcements yet" /></Card>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => (
            <Card key={a._id} className="p-5">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-sm text-titan-text">{a.title}</p>
              </div>
              <p className="text-sm mt-2 text-titan-sub whitespace-pre-wrap">{a.body}</p>
              <p className="text-xs mt-3 text-titan-sub">{a.createdBy?.name || 'Unknown'} • {fmtDate(a.createdAt)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
