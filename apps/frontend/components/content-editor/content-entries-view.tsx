'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { FileText, LayersIcon, PlusIcon } from 'lucide-react';
import { listSchemas } from '@/lib/api/schemas';
import { Badge, Breadcrumbs, Button, Card, CardContent } from '@repo/shared-ui';
import { useAuthStore } from '@/stores/auth-store';
import { useHasPermission } from '@/hooks/use-permissions';
import { ContentEntryList } from './content-entry-list';

export function ContentEntriesView() {
  const searchParams = useSearchParams();
  const activeTypeSlug = searchParams?.get('type');

  const {
    data: schemasData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['schemas'],
    queryFn: () => listSchemas({ pageSize: 100 }),
  });

  const user = useAuthStore((state) => state.user);
  const isAdmin =
    user?.roles?.some((role) =>
      ['admin', 'super_admin'].includes(role.toLowerCase()),
    ) || false;

  const schemas = useMemo(() => {
    const list = schemasData?.data ?? [];
    if (isAdmin || !user?.permissions) return list;
    const permissions = user.permissions;
    return list.filter((s) =>
      permissions.some(
        (p) =>
          (p.schemaId === s.id || p.schemaId === '*' || !p.schemaId) &&
          ['read', 'create', 'update', '*'].includes(p.action),
      ),
    );
  }, [schemasData, isAdmin, user]);

  // Determine active schema (from query param or default to first available permitted schema)
  const activeSchema = useMemo(() => {
    if (!schemas.length) return null;
    if (activeTypeSlug) {
      const match = schemas.find((s) => s.slug === activeTypeSlug);
      if (match) return match;
    }
    return schemas[0];
  }, [schemas, activeTypeSlug]);

  const canCreate = useHasPermission('create', activeSchema?.id);

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <p className="text-muted-foreground text-sm">
          Loading content entries…
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <p role="alert" className="text-destructive text-sm">
        Failed to load content types.
      </p>
    );
  }

  if (!schemas.length || !activeSchema) {
    return (
      <div className="grid gap-6">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <FileText className="size-4" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Content Manager
          </h1>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <div className="bg-muted flex size-12 items-center justify-center rounded-full">
              <LayersIcon className="text-muted-foreground size-6" />
            </div>
            <div className="grid gap-1">
              <h3 className="font-semibold text-lg">
                No content types defined
              </h3>
              <p className="text-muted-foreground text-sm">
                Create a Content Type first before managing content entries.
              </p>
            </div>
            {isAdmin ? (
              <Button asChild>
                <Link href="/content-types/new">
                  <PlusIcon className="size-4 mr-2" />
                  New Content Type
                </Link>
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground italic">
                Please contact an administrator to define content types.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6 w-full">
      <Breadcrumbs
        variant="text"
        size="sm"
        className="p-0 bg-transparent"
        items={[{ label: 'Content' }, { label: activeSchema.name }]}
      />

      {/* 100% Full-Width Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileText className="size-4" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {activeSchema.name}
            </h1>
            <Badge variant="outline" size="sm" className="font-mono text-xs">
              {activeSchema.slug}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Manage and publish entries for {activeSchema.name}.
          </p>
        </div>

        {canCreate ? (
          <Button asChild>
            <Link href={`/content/${activeSchema.slug}/new`}>
              <PlusIcon className="size-4 mr-2" />
              New Entry
            </Link>
          </Button>
        ) : (
          <Badge variant="outline" className="text-muted-foreground py-1 px-3">
            Read-only Access
          </Badge>
        )}
      </div>

      {/* 100% Full-Width Ignix UI Data Table */}
      <ContentEntryList key={activeSchema.id} schema={activeSchema} />
    </div>
  );
}
