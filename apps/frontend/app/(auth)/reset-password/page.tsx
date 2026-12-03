import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';
import { AuthSplitLayout } from '@/components/auth/auth-split-layout';

export const metadata: Metadata = {
  title: 'Set New Password — Headless CMS',
};

export default function ResetPasswordPage() {
  return (
    <AuthSplitLayout>
      <div className="w-full">
        <div className="text-center mb-6 space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Set New Password
          </h1>
          <p className="text-xs text-muted-foreground">
            Set a new password to access the account
          </p>
        </div>
        <Suspense
          fallback={
            <div className="text-center text-sm text-muted-foreground p-4">
              Loading...
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </AuthSplitLayout>
  );
}
