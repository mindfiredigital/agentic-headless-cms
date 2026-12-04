import type { Metadata } from 'next';
import { EditEntryView } from '@/components/content-editor/edit-entry-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ schemaSlug: string; entryId: string }>;
}): Promise<Metadata> {
  const { schemaSlug } = await params;
  return {
    title: `Edit ${schemaSlug} Entry — Headless CMS`,
  };
}

export default async function EditContentEntryPage({
  params,
}: {
  params: Promise<{ schemaSlug: string; entryId: string }>;
}) {
  const { schemaSlug, entryId } = await params;
  return <EditEntryView schemaSlug={schemaSlug} entryId={entryId} />;
}
