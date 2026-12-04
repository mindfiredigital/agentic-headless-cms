import type { Metadata } from 'next';
import { SchemaEntryListView } from '@/components/content-editor/schema-entry-list-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ schemaSlug: string }>;
}): Promise<Metadata> {
  const { schemaSlug } = await params;
  return {
    title: `${schemaSlug} — Headless CMS`,
  };
}

export default async function ContentTypeEntriesPage({
  params,
}: {
  params: Promise<{ schemaSlug: string }>;
}) {
  const { schemaSlug } = await params;
  return <SchemaEntryListView schemaSlug={schemaSlug} />;
}
