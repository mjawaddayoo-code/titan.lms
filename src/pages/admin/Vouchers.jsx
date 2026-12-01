import React, { useEffect, useState } from 'react';
import { Plus, Search, Zap } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Select from '../../components/common/Select.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import VoucherTable from '../../components/vouchers/VoucherTable.jsx';
import VoucherFormModal from '../../components/vouchers/VoucherFormModal.jsx';
import BulkVoucherModal from '../../components/vouchers/BulkVoucherModal.jsx';
import VoucherPreview from '../../components/vouchers/VoucherPreview.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useTableControls } from '../../hooks/useTableControls.js';
import * as voucherService from '../../services/voucherService.js';
import * as studentService from '../../services/studentService.js';
import * as classService from '../../services/classService.js';

export default function Vouchers() {
  const toast = useToast();

  const [vouchers, setVouchers] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const [formModal, setFormModal] = useState(null);
  const [bulkModal, setBulkModal] = useState(false);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { query, setQuery, page, setPage, totalPages, paged } = useTableControls(
    vouchers,
    [],
    8
  );

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [vouchersRes, studentsRes, classesRes] = await Promise.all([
        voucherService.getVouchers(statusFilter ? { status: statusFilter } : {}),
        studentService.getStudents(),
        classService.getClasses(),
      ]);
      setVouchers(vouchersRes.items);
      setStudents(studentsRes.items);
      setClasses(classesRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const filteredByName = query
    ? paged.filter((v) => (v.student?.name || '').toLowerCase().includes(query.toLowerCase()) || (v.voucherNo || '').toLowerCase().includes(query.toLowerCase()))
    : paged;

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await voucherService.createVoucher(payload);
        toast('Voucher issued');
      } else {
        await voucherService.updateVoucher(formModal.data._id, payload);
        toast('Voucher updated');
      }
      setFormModal(null);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async (voucher) => {
    try {
      await voucherService.markVoucherPaid(voucher._id);
      toast('Marked as paid');
      await load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleBulkGenerate = async (payload) => {
    setBulkSaving(true);
    try {
      const res = await voucherService.bulkGenerateVouchersForClass(payload);
      toast(`${res.createdCount} voucher(s) generated${res.skippedCount ? `, ${res.skippedCount} already existed` : ''}`);
      setBulkModal(false);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBulkSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await voucherService.deleteVoucher(confirmDelete._id);
      toast('Voucher deleted');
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
        title="Fee Vouchers"
        subtitle={loading ? 'Loading...' : `${vouchers.length} vouchers`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setBulkModal(true)}>
              <Zap size={15} /> Generate for All Classes
            </Button>
            <Button onClick={() => setFormModal({ mode: 'add' })}>
              <Plus size={15} /> Issue Voucher
            </Button>
          </div>
        }
      />

      <Card>
        {loading ? (
          <LoadingState label="Loading vouchers..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <>
            <div className="flex items-center gap-3 p-4 border-b border-titan-border flex-wrap">
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 flex-1 min-w-[200px] max-w-sm bg-titan-bg border border-titan-border">
                <Search size={14} className="text-titan-sub" />
                <input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="Search by student or voucher #..."
                  className="bg-transparent outline-none text-sm w-full"
                />
              </div>
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="max-w-[160px]">
                <option value="">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
                <option value="Overdue">Overdue</option>
              </Select>
            </div>

            <VoucherTable
              vouchers={filteredByName}
              onView={setViewing}
              onEdit={(v) => setFormModal({ mode: 'edit', data: v })}
              onDelete={setConfirmDelete}
              onMarkPaid={handleMarkPaid}
            />

            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </Card>

      <VoucherFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        students={students}
        classes={classes}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      {viewing && <VoucherPreview voucher={viewing} onClose={() => setViewing(null)} />}

      <BulkVoucherModal
        open={bulkModal}
        classes={classes}
        onClose={() => setBulkModal(false)}
        onSubmit={handleBulkGenerate}
        submitting={bulkSaving}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove voucher ${confirmDelete?.voucherNo} for ${confirmDelete?.student?.name}.`}
        loading={deleting}
      />
    </div>
  );
}
