import type { Metadata } from 'next';
import { AgentsView } from '@/components/agents/agents-view';

export const metadata: Metadata = {
  title: 'Autonomous Agents — Headless CMS',
};

export default function AgentsPage() {
  return <AgentsView />;
}
