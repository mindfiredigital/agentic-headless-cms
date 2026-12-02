import type { Metadata } from 'next';
import { RolesAccessView } from '@/components/roles-access/roles-access-view';

export const metadata: Metadata = {
  title: 'Roles & Access — Headless CMS',
};

export default function RolesAccessPage() {
  return <RolesAccessView />;
}
