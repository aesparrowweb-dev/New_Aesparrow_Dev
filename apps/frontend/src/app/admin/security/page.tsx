'use client';

import { PageHeader } from '@/components/admin/page-header';
import { MfaSetup } from '@/components/admin/mfa-setup';

export default function AdminSecurityPage() {
  return (
    <div>
      <PageHeader title="Security" />
      <div className="mt-6">
        <MfaSetup />
      </div>
    </div>
  );
}
