import React, { useEffect, useState } from 'react';
import { Layers, Users, MapPin } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import * as teacherService from '../../services/teacherService.js';

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await teacherService.getMyClasses();
      setClasses(res.items);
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
      <SectionHeader title="My Course Batches" subtitle={loading ? 'Loading...' : `${classes.length} course batches assigned to you`} />

      {loading ? (
        <Card><LoadingState label="Loading your course batches..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : classes.length === 0 ? (
        <Card><EmptyState icon={Layers} title="No course batches assigned yet" subtitle="Ask an admin to assign you to a course batch." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((c) => (
            <Card key={c._id} className="p-5">
              <div className="p-2.5 rounded-xl inline-flex bg-titan-accentSoft mb-3">
                <Layers size={18} className="text-titan-accent" />
              </div>
              <p className="font-semibold text-sm text-titan-text">{c.name}</p>
              <p className="text-xs mt-1 text-titan-sub">Batch {c.name}</p>
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-titan-border text-xs text-titan-sub">
                <span className="flex items-center gap-1"><Users size={12} /> {c.studentCount || 0} students</span>
                {c.room && <span className="flex items-center gap-1"><MapPin size={12} /> {c.room}</span>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
