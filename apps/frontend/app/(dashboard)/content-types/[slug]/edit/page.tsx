import type { Metadata } from 'next';
import { EditSchemaView } from '@/components/schema-builder/edit-schema-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Edit ${slug} — Headless CMS`,
  };
}

export default async function EditContentTypePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <EditSchemaView slug={slug} />;
}
