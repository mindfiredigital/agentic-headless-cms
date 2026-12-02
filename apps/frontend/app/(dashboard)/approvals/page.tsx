import type { Metadata } from 'next';
import { ApprovalsView } from '@/components/approvals/approvals-view';

export const metadata: Metadata = {
  title: 'Approvals — Headless CMS',
};

export default function ApprovalsPage() {
  return <ApprovalsView />;
}
