import React from 'react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import PhotoCapture from '../../components/common/PhotoCapture.jsx';
import ChangePasswordForm from '../../components/settings/ChangePasswordForm.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import * as studentService from '../../services/studentService.js';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const student = user?.student;

  // Called by PhotoCapture once it has already uploaded the file/capture to
  // Cloudinary (POST /api/uploads/photo) and has a hosted URL back - this
  // just persists that URL onto the student's own record (and the linked
  // login's avatar) via PUT /api/students/me/photo, then refreshes the
  // session so it's reflected everywhere immediately (header, ID card, etc).
  const handlePhotoChange = async (url) => {
    if (!url) return; // PhotoCapture's "Remove" clears the preview only - self-service never blanks the record
    try {
      await studentService.updateMyPhoto(url);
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
          {student && (
            <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
              <div><p className="text-xs text-titan-sub">Class</p><p className="text-titan-text">{student.class?.name || '-'}</p></div>
              <div><p className="text-xs text-titan-sub">Roll No.</p><p className="text-titan-text">{student.roll || '-'}</p></div>
              <div><p className="text-xs text-titan-sub">Student ID</p><p className="text-titan-text">{student.studentId || '-'}</p></div>
              <div><p className="text-xs text-titan-sub">Phone</p><p className="text-titan-text">{student.phone || '-'}</p></div>
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-titan-border">
            <PhotoCapture value={student?.photo} onChange={handlePhotoChange} />
          </div>
        </Card>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
