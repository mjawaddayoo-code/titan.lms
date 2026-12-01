import React, { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import StudentTable from '../../components/students/StudentTable.jsx';
import StudentFormModal from '../../components/students/StudentFormModal.jsx';
import StudentProfileModal from '../../components/students/StudentProfileModal.jsx';
import VoucherPreview from '../../components/vouchers/VoucherPreview.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useServerTable } from '../../hooks/useServerTable.js';
import { useNavigate } from 'react-router-dom';
import * as studentService from '../../services/studentService.js';
import * as classService from '../../services/classService.js';
import * as voucherService from '../../services/voucherService.js';

export default function ReceptionStudents() {
  const toast = useToast();
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [refLoading, setRefLoading] = useState(true);
  const [refError, setRefError] = useState(null);

  const {
    items: students, total, page, setPage, query, setQuery, totalPages, loading, error, reload,
  } = useServerTable(studentService.getStudents);

  const [formModal, setFormModal] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [generatingVoucherId, setGeneratingVoucherId] = useState(null);
  const [voucherPreview, setVoucherPreview] = useState(null);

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

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      await studentService.updateStudent(formModal.data._id, payload);
      toast('Student updated');
      setFormModal(null);
      await reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Deleting a student is admin-only (see backend/routes/studentRoutes.js) -
  // the backend enforces this regardless of what the frontend allows, so
  // a receptionist clicking delete gets a clear 403 message here.
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentService.deleteStudent(confirmDelete._id);
      toast('Student deleted');
      setConfirmDelete(null);
      await reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  // One-click fee voucher generation for a single student, straight from
  // the students list - no form, uses the student's configured fee amount.
  const handleGenerateVoucher = async (student) => {
    setGeneratingVoucherId(student._id);
    try {
      const res = await voucherService.quickGenerateVoucher(student._id);
      toast(res.alreadyExisted ? 'Voucher already existed for this period' : 'Voucher generated');
      setVoucherPreview(res.item);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setGeneratingVoucherId(null);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Students"
        subtitle={loading ? 'Loading...' : `${total} students enrolled`}
        action={<Button onClick={() => navigate('/reception/register-student')}><Plus size={15} /> Register Student</Button>}
      />

      <Card>
        <div className="flex items-center gap-3 p-4 border-b border-titan-border flex-wrap">
          <div className="flex items-center gap-2 rounded-lg px-3 py-2 flex-1 min-w-[200px] bg-titan-bg border border-titan-border">
            <Search size={14} className="text-titan-sub" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search students..."
              className="bg-transparent outline-none text-sm w-full"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading students..." />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <StudentTable
              students={students}
              onView={setViewing}
              onEdit={(s) => setFormModal({ mode: 'edit', data: s })}
              onDelete={setConfirmDelete}
              onGenerateVoucher={handleGenerateVoucher}
              generatingVoucherId={generatingVoucherId}
            />

            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </Card>

      <StudentFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        classes={classes}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <StudentProfileModal open={!!viewing} student={viewing} onClose={() => setViewing(null)} />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove ${confirmDelete?.name} from the system.`}
        loading={deleting}
      />

      {voucherPreview && <VoucherPreview voucher={voucherPreview} onClose={() => setVoucherPreview(null)} />}
    </div>
  );
}
