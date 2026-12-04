import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background min-h-screen w-full flex items-center justify-center">
      {children}
    </div>
  );
}
