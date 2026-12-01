import React, { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import TeacherTable from '../../components/teachers/TeacherTable.jsx';
import TeacherFormModal from '../../components/teachers/TeacherFormModal.jsx';
import TeacherProfileModal from '../../components/teachers/TeacherProfileModal.jsx';
import WelcomeLetterDialog from '../../components/welcome/WelcomeLetterDialog.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useServerTable } from '../../hooks/useServerTable.js';
import * as teacherService from '../../services/teacherService.js';
import * as classService from '../../services/classService.js';

export default function Teachers() {
  const toast = useToast();

  const [classes, setClasses] = useState([]);
  const [refLoading, setRefLoading] = useState(true);
  const [refError, setRefError] = useState(null);

  const {
    items: teachers, total, page, setPage, query, setQuery, totalPages, loading, error, reload,
  } = useServerTable(teacherService.getTeachers);

  const [formModal, setFormModal] = useState(null); // { mode: 'add'|'edit', data? }
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [resettingId, setResettingId] = useState(null);
  // { person, credentials, emailSent } - drives the full printable Welcome
  // Letter, shown right after creation and reusable any time from the
  // profile modal (after a password reset).
  const [welcome, setWelcome] = useState(null);

  // Classes are loaded in full (never paginated) - they feed the Add/Edit
  // Teacher assigned-classes checklist, which needs every option, not just
  // the current page of the Teachers table.
  const loadReferenceData = async () => {
    setRefLoading(true);
    setRefError(null);
    try {
      const classesRes = await classService.getClasses();
      setClasses(classesRes.items);
    } catch (err) {
      setRefError(err.message);
    } finally {
      setRefLoading(false);
    }
  };

  useEffect(() => {
    loadReferenceData();
  }, []);

  const classNamesFor = (ids) =>
    (ids || []).map((id) => classes.find((c) => c._id === (id?._id || id))?.name).filter(Boolean);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        const res = await teacherService.createTeacher(payload);
        toast('Teacher added');
        setWelcome({
          person: { ...res.item, classNames: classNamesFor(payload.assignedClasses) },
          credentials: res.credentials,
          emailSent: res.emailSent,
        });
      } else {
        await teacherService.updateTeacher(formModal.data._id, payload);
        toast('Teacher updated');
      }
      setFormModal(null);
      await reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await teacherService.deleteTeacher(confirmDelete._id);
      toast('Teacher deleted');
      setConfirmDelete(null);
      await reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Re-print a Welcome Letter for an existing teacher at any time - issues
  // a fresh password first since the original is hashed and unrecoverable.
  const handlePrintWelcome = async (teacher) => {
    setResettingId(teacher._id);
    try {
      const res = await teacherService.resetTeacherPassword(teacher._id);
      setWelcome({
        person: { ...teacher, classNames: (teacher.assignedClasses || []).map((c) => c.name) },
        credentials: res.credentials,
        emailSent: false,
      });
      setViewing(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setResettingId(null);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Teachers"
        subtitle={loading ? 'Loading...' : `${total} teachers on staff`}
        action={
          <Button onClick={() => setFormModal({ mode: 'add' })}>
            <Plus size={15} /> Add Teacher
          </Button>
        }
      />

      <Card>
        <div className="flex items-center gap-3 p-4 border-b border-titan-border flex-wrap">
          <div className="flex items-center gap-2 rounded-lg px-3 py-2 flex-1 min-w-[200px] max-w-sm bg-titan-bg border border-titan-border">
            <Search size={14} className="text-titan-sub" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search teachers..."
              className="bg-transparent outline-none text-sm w-full"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading teachers..." />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <TeacherTable
              teachers={teachers}
              onView={setViewing}
              onEdit={(t) => setFormModal({ mode: 'edit', data: t })}
              onDelete={setConfirmDelete}
            />

            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </Card>

      <TeacherFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        classes={classes}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <TeacherProfileModal
        open={!!viewing}
        teacher={viewing}
        onClose={() => setViewing(null)}
        onPrintWelcome={handlePrintWelcome}
        printing={!!resettingId}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove ${confirmDelete?.name} and their login account.`}
        loading={deleting}
      />

      <WelcomeLetterDialog
        open={!!welcome}
        type="teacher"
        person={welcome?.person}
        credentials={welcome?.credentials}
        emailSent={welcome?.emailSent}
        onClose={() => setWelcome(null)}
      />
    </div>
  );
}
