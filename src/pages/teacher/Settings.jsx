import React, { useEffect, useState } from 'react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import PhotoCapture from '../../components/common/PhotoCapture.jsx';
import ChangePasswordForm from '../../components/settings/ChangePasswordForm.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { Wallet } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import * as teacherService from '../../services/teacherService.js';
import * as salaryService from '../../services/salaryService.js';
import { formatCurrency } from '../../utils/currency.js';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const teacher = user?.teacher;

  const [salary, setSalary] = useState([]);
  const [salaryLoading, setSalaryLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await salaryService.getMySalary();
        setSalary(res.items);
      } catch (err) {
        // Non-fatal - the rest of the Settings page still works without it.
      } finally {
        setSalaryLoading(false);
      }
    })();
  }, []);

  // Called by PhotoCapture once it has already uploaded the file/capture to
  // Cloudinary (POST /api/uploads/photo) and has a hosted URL back - this
  // just persists that URL onto the teacher's own record (and the linked
  // login's avatar) via PUT /api/teachers/me/photo, then refreshes the
  // session so it's reflected everywhere immediately (header, ID card, etc).
  const handlePhotoChange = async (url) => {
    if (!url) return;
    try {
      await teacherService.updateMyPhoto(url);
      await refreshUser();
      toast('Profile picture updated');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div>
      <SectionHeader title="Settings" subtitle="Your profile and account security" />
      <div className="space-y-5">
        <Card className="p-5">
          <p className="text-sm font-semibold mb-4 text-titan-text">Profile</p>
          <div className="flex items-center gap-3">
            <Avatar name={user?.name || ''} photo={user?.avatar} size={48} />
            <div>
              <p className="text-sm font-medium text-titan-text">{user?.name}</p>
              <p className="text-xs text-titan-sub">{user?.email}</p>
            </div>
          </div>
          {teacher && (
            <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
              <div><p className="text-xs text-titan-sub">Subject</p><p className="text-titan-text">{teacher.subject || '-'}</p></div>
              <div><p className="text-xs text-titan-sub">Salary</p><p className="text-titan-text">{teacher.salary ? formatCurrency(teacher.salary) : '-'}</p></div>
              <div><p className="text-xs text-titan-sub">Teacher ID</p><p className="text-titan-text">{teacher.teacherId || '-'}</p></div>
              <div><p className="text-xs text-titan-sub">Phone</p><p className="text-titan-text">{teacher.phone || '-'}</p></div>
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-titan-border">
            <PhotoCapture value={teacher?.photo} onChange={handlePhotoChange} />
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-semibold mb-4 text-titan-text">My Salary</p>
          {salaryLoading ? (
            <LoadingState label="Loading salary history..." />
          ) : salary.length === 0 ? (
            <EmptyState icon={Wallet} title="No salary records yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-titan-sub">
                    {['Month', 'Amount', 'Status', 'Paid Date'].map((h) => (
                      <th key={h} className="px-3 py-2 font-medium text-xs whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {salary.map((row) => (
                    <tr key={row._id} className="border-t border-titan-border">
                      <td className="px-3 py-2 whitespace-nowrap text-titan-text">{row.month}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-titan-sub">{formatCurrency(row.amount)}</td>
                      <td className="px-3 py-2"><Badge tone={statusTone(row.status)}>{row.status}</Badge></td>
                      <td className="px-3 py-2 whitespace-nowrap text-titan-sub">{row.paidDate ? new Date(row.paidDate).toLocaleDateString() : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <ChangePasswordForm />
      </div>
    </div>
  );
}
