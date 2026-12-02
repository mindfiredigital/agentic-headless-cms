import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import { AuthSplitLayout } from '@/components/auth/auth-split-layout';

export const metadata: Metadata = {
  title: 'Forgot Password — Headless CMS',
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplitLayout>
      <div className="w-full">
        <div className="text-center mb-6 space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Reset Password
          </h1>
          <p className="text-xs text-muted-foreground">
            Request a password reset link
          </p>
        </div>
        <ForgotPasswordForm />
      </div>
    </AuthSplitLayout>
  );
}
