import type { Metadata } from 'next';
import { WebhooksView } from '@/components/webhooks/webhooks-view';

export const metadata: Metadata = {
  title: 'Webhooks — Headless CMS',
};

export default function WebhooksPage() {
  return <WebhooksView />;
}
