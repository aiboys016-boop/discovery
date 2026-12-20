import React from 'react';
import AdminLayout from '../components/admin/AdminLayout';
import PartnerVerificationQueue from '../components/admin/PartnerVerificationQueue';

export default function AdminVerification() {
  return (
    <AdminLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-black text-text-dark">Partner verification</h2>
        <p className="text-sm text-muted-text">Review partner listings before they appear in the public marketplace.</p>
      </div>
      <PartnerVerificationQueue />
    </AdminLayout>
  );
}
