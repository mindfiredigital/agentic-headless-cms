import type { Metadata } from 'next';
import { NewEntryView } from '@/components/content-editor/new-entry-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ schemaSlug: string }>;
}): Promise<Metadata> {
  const { schemaSlug } = await params;
  return {
    title: `New ${schemaSlug} Entry — Headless CMS`,
  };
}

export default async function NewContentEntryPage({
  params,
}: {
  params: Promise<{ schemaSlug: string }>;
}) {
  const { schemaSlug } = await params;
  return <NewEntryView schemaSlug={schemaSlug} />;
}
