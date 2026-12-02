import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AcceptInviteForm } from '@/components/auth/accept-invite-form';
import { AuthSplitLayout } from '@/components/auth/auth-split-layout';

export const metadata: Metadata = {
  title: 'Activate Account — Headless CMS',
};

export default function AcceptInvitePage() {
  return (
    <AuthSplitLayout>
      <div className="w-full animate-in fade-in-50 duration-200">
        <Suspense
          fallback={
            <div className="text-center text-sm text-muted-foreground p-8">
              Loading...
            </div>
          }
        >
          <AcceptInviteForm />
        </Suspense>
      </div>
    </AuthSplitLayout>
  );
}
