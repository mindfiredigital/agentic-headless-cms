import type { Metadata } from 'next';
import { AuditLogView } from '@/components/audit-log/audit-log-view';

export const metadata: Metadata = {
  title: 'Audit Log — Headless CMS',
};

export default function AuditLogPage() {
  return <AuditLogView />;
}
