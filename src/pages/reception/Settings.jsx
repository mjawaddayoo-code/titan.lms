import React from 'react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import ChangePasswordForm from '../../components/settings/ChangePasswordForm.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function Settings() {
  const { user } = useAuth();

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
              <p className="text-xs text-titan-sub mt-0.5">Receptionist</p>
            </div>
          </div>
        </Card>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
