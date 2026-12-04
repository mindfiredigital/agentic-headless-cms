import type { Metadata } from 'next';
import { WorkflowsView } from '@/components/workflows/workflows-view';

export const metadata: Metadata = {
  title: 'Workflows — Headless CMS',
};

export default function WorkflowsPage() {
  return <WorkflowsView />;
}
