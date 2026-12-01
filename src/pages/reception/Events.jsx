import React, { useEffect, useState } from 'react';
import { Plus, CalendarDays, Pencil, Trash2, MapPin, Clock } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EventFormModal from '../../components/events/EventFormModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as eventService from '../../services/eventService.js';
import * as classService from '../../services/classService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '');

export default function ReceptionEvents() {
  const toast = useToast();

  const [events, setEvents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [eventsRes, classesRes] = await Promise.all([eventService.getEvents(), classService.getClasses()]);
      setEvents(eventsRes.items);
      setClasses(classesRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await eventService.createEvent(payload);
        toast('Event created and notifications sent');
      } else {
        await eventService.updateEvent(formModal.data._id, payload);
        toast('Event updated');
      }
      setFormModal(null);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await eventService.deleteEvent(confirmDelete._id);
      toast('Event deleted');
      setConfirmDelete(null);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Events"
        subtitle={loading ? 'Loading...' : `${events.length} events`}
        action={<Button onClick={() => setFormModal({ mode: 'add' })}><Plus size={15} /> Create Event</Button>}
      />

      {loading ? (
        <Card><LoadingState label="Loading events..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : events.length === 0 ? (
        <Card><EmptyState icon={CalendarDays} title="No events yet" subtitle="Create your first event to notify students or teachers." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((e) => (
            <Card key={e._id} className="p-5 group relative">
              <div className="flex items-start justify-between gap-2">
                <div className="p-2.5 rounded-xl inline-flex bg-titan-accentSoft">
                  <CalendarDays size={18} className="text-titan-accent" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setFormModal({ mode: 'edit', data: e })} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={13} className="text-titan-sub" />
                  </button>
                  <button onClick={() => setConfirmDelete(e)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Trash2 size={13} className="text-titan-danger" />
                  </button>
                </div>
              </div>
              <p className="font-semibold text-sm mt-3 text-titan-text">{e.title}</p>
              {e.description && <p className="text-xs mt-1 text-titan-sub line-clamp-2">{e.description}</p>}
              <div className="flex items-center gap-1.5 mt-3">
                <Badge tone="accent">{e.audience}</Badge>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-titan-border text-xs text-titan-sub">
                <span className="flex items-center gap-1"><Clock size={12} /> {fmtDate(e.date)} {e.startTime}</span>
                {e.location && <span className="flex items-center gap-1"><MapPin size={12} /> {e.location}</span>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <EventFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        classes={classes}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove "${confirmDelete?.title}".`}
        loading={deleting}
      />
    </div>
  );
}
