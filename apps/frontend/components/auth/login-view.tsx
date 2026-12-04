'use client';

import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/login-form';
import { AuthSplitLayout } from '@/components/auth/auth-split-layout';

export function LoginView() {
  return (
    <AuthSplitLayout>
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
