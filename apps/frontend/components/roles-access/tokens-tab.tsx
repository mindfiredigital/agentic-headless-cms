'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { Check, Copy, KeyRound, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  Modal,
  Input,
  Typography,
  Dropdown,
  DropdownItem,
  DataTable,
} from '@repo/shared-ui';
import {
  createToken,
  listRoles,
  listTokens,
  revokeToken,
} from '@/lib/api/access';
import { FormattedDate } from '@/components/common/formatted-date';

export function TokensTab() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isRevokeOpen, setIsRevokeOpen] = useState(false);
  const [tokenToRevoke, setTokenToRevoke] = useState<string | null>(null);
  const [newTokenName, setNewTokenName] = useState('');
  const [newTokenRoleId, setNewTokenRoleId] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState('createdAt:desc');
  const [search, setSearch] = useState('');

  const { data: tokensData, isLoading } = useQuery({
    queryKey: ['access', 'tokens', page, pageSize, sort, search],
    queryFn: () => listTokens({ page, pageSize, sort, search }),
    placeholderData: keepPreviousData,
  });

  const { data: rolesData } = useQuery({
    queryKey: ['access', 'roles'],
    queryFn: () => listRoles({ page: 1, pageSize: 100 }),
  });

  const tokens = tokensData?.data || [];
  const roles = rolesData?.data || [];

  const createMutation = useMutation({
    mutationFn: () =>
      createToken(
        { name: newTokenName, roleId: newTokenRoleId, type: 'user' },
        mfaCode,
      ),
    onSuccess: (data) => {
      setGeneratedToken(data.rawToken || null);
      queryClient.invalidateQueries({ queryKey: ['access', 'tokens'] });
    },
    onError: (err) => {
      const error = err as { message?: string };
      alert(error?.message || 'Failed to generate token');
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => revokeToken(id, mfaCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['access', 'tokens'] });
      closeRevokeDialog();
    },
    onError: (err) => {
      const error = err as { message?: string };
      alert(error?.message || 'Failed to revoke token');
    },
  });

  const handleCopy = () => {
    if (generatedToken) {
      navigator.clipboard.writeText(generatedToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const closeDialog = () => {
    setIsCreateOpen(false);
    setGeneratedToken(null);
    setNewTokenName('');
    setNewTokenRoleId('');
    setMfaCode('');
  };

  const closeRevokeDialog = () => {
    setIsRevokeOpen(false);
    setTokenToRevoke(null);
    setMfaCode('');
  };

  if (isLoading && !tokensData) {
    return (
      <div className="text-center text-muted-foreground py-8">Loading...</div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setIsCreateOpen(true)} className="gap-1.5">
          <KeyRound className="size-4" />
          Generate Token
        </Button>
        <Modal
          isOpen={isCreateOpen}
          onClose={closeDialog}
          title="Generate API Token"
          showFooter={false}
        >
          {generatedToken ? (
            <div className="space-y-4 py-3">
              <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <p className="text-sm font-semibold">
                  Token generated successfully
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Please copy it now, as you won&apos;t be able to see it again.
                </p>
              </div>
              <div className="flex gap-2 items-center">
                <Input
                  disabled
                  placeholder="Token string"
                  variant="default"
                  value={generatedToken}
                  className="font-mono text-xs flex-1 bg-muted/40"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopy}
                  aria-label="Copy token"
                  className="size-9 shrink-0"
                >
                  {copied ? (
                    <Check className="size-4 text-emerald-600" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                </Button>
              </div>
              <div className="flex justify-end pt-3 border-t border-border mt-4">
                <Button onClick={closeDialog} size="sm">
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Typography
                  variant="label"
                  className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                >
                  Token Name
                </Typography>
                <Input
                  placeholder="e.g. CI/CD Script"
                  value={newTokenName}
                  onChange={(val: string) => setNewTokenName(val)}
                  variant="default"
                />
              </div>
              <div className="space-y-1.5">
                <Typography
                  variant="label"
                  className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                >
                  Role
                </Typography>
                <div>
                  <Dropdown
                    trigger={
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        {roles.find((r) => r.id === newTokenRoleId)?.name ||
                          'Select a role...'}
                      </Button>
                    }
                  >
                    {roles.map((r) => (
                      <DropdownItem
                        key={r.id}
                        onSelect={() => setNewTokenRoleId(r.id)}
                      >
                        {r.name}
                      </DropdownItem>
                    ))}
                  </Dropdown>
                </div>
              </div>
              <div className="space-y-1.5">
                <Typography
                  variant="label"
                  className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                >
                  MFA Code
                </Typography>
                <Input
                  placeholder="6-digit authenticator code"
                  value={mfaCode}
                  onChange={(val: string) => setMfaCode(val)}
                  variant="default"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-4">
                <Button type="button" variant="outline" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button type="button" onClick={() => createMutation.mutate()}>
                  {createMutation.isPending ? 'Generating...' : 'Generate'}
                </Button>
              </div>
            </div>
          )}
        </Modal>
        <Modal
          isOpen={isRevokeOpen}
          onClose={closeRevokeDialog}
          title="Revoke Token"
          showFooter={false}
        >
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to revoke this token? This action cannot be
              undone. Please provide the MFA code to confirm.
            </p>
            <div className="space-y-1.5">
              <Typography
                variant="label"
                className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
              >
                MFA Code
              </Typography>
              <Input
                placeholder="6-digit authenticator code"
                value={mfaCode}
                onChange={(val: string) => setMfaCode(val)}
                variant="default"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={closeRevokeDialog}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (tokenToRevoke) {
                    revokeMutation.mutate(tokenToRevoke);
                  }
                }}
              >
                {revokeMutation.isPending ? 'Revoking...' : 'Revoke'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
      <div className="border border-border rounded-xl overflow-hidden bg-card shadow-xs w-full max-w-full min-w-0">
        <DataTable
          columns={[
            { label: 'Name', key: 'name', sortable: true },
            { label: 'Role', key: 'role', sortable: true },
            { label: 'Created At', key: 'createdAt', sortable: true },
            { label: 'Status', key: 'status', sortable: true },
            {
              label: 'Actions',
              key: 'actions',
              sortable: false,
              align: 'right',
            },
          ]}
          rows={tokens.map((token) => ({
            name: (
              <span className="font-medium text-foreground">{token.name}</span>
            ),
            role: (
              <Badge variant="outline" size="sm" className="font-mono text-xs">
                {roles.find((r) => r.id === token.roleId)?.name || 'Unknown'}
              </Badge>
            ),
            createdAt: <FormattedDate date={token.createdAt} />,
            status: token.revokedAt ? (
              <Badge variant="destructive" size="sm">
                Revoked
              </Badge>
            ) : (
              <Badge variant="success" size="sm">
                Active
              </Badge>
            ),
            actions: (
              <div className="text-right">
                {!token.revokedAt && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 size-8"
                    onClick={() => {
                      setTokenToRevoke(token.id);
                      setIsRevokeOpen(true);
                    }}
                    title="Revoke Token"
                    aria-label="Revoke Token"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            ),
          }))}
          enableFiltering={true}
          manualFiltering={true}
          searchValue={search}
          filterPlaceholder="Search tokens..."
          onSearchChange={(val: string) => {
            setSearch(val);
            setPage(1);
          }}
          enableSorting={true}
          manualSorting={true}
          defaultSortKey={sort.split(':')[0]}
          defaultSortDirection={sort.split(':')[1] as 'asc' | 'desc'}
          onSortChange={(
            key: string | number | symbol,
            direction: 'asc' | 'desc',
          ) => {
            setSort(`${String(key)}:${direction}`);
            setPage(1);
          }}
          enablePagination={true}
          manualPagination={true}
          page={page}
          pageCount={tokensData?.meta?.pagination?.pageCount ?? 1}
          totalCount={tokensData?.meta?.pagination?.total ?? tokens.length}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 20, 25, 50]}
          onPageSizeChange={(newSize: number) => {
            setPageSize(newSize);
            setPage(1);
          }}
          onPageChange={(newPage: number) => setPage(newPage)}
          emptyMessage={
            search
              ? 'No tokens match the search filter.'
              : 'No API tokens configured yet.'
          }
        />
      </div>
    </div>
  );
}
