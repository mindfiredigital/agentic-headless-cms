'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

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
  deleteUser,
  inviteUser,
  listRoles,
  listUsers,
  updateUserRole,
} from '@/lib/api/access';
import { UsersTabProps } from '@/types/component.types';
import { FormattedDate } from '@/components/common/formatted-date';
import type { UserRecord } from '@repo/types';

export function UsersTab({ isAdmin = false }: UsersTabProps) {
  const queryClient = useQueryClient();
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [roleId, setRoleId] = useState('');
  const [devInviteUrl, setDevInviteUrl] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserRecord | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState('createdAt:desc');
  const [search, setSearch] = useState('');

  const { data: usersData, isLoading } = useQuery({
    queryKey: ['access', 'users', page, pageSize, sort, search],
    queryFn: () => listUsers({ page, pageSize, sort, search }),
    placeholderData: keepPreviousData,
  });

  const { data: rolesData } = useQuery({
    queryKey: ['access', 'roles'],
    queryFn: () => listRoles({ page: 1, pageSize: 100 }), // Fetch all roles for dropdown
    enabled: isAdmin,
  });

  const users = usersData?.data || [];
  const roles = rolesData?.data || [];

  const inviteMutation = useMutation({
    mutationFn: inviteUser,
    onSuccess: (data) => {
      toast.success('Invitation sent');
      queryClient.invalidateQueries({ queryKey: ['access', 'users'] });
      setIsInviteOpen(false);
      setEmail('');
      setFirstName('');
      setLastName('');
      setRoleId('');
      if (data.inviteUrl) {
        setDevInviteUrl(data.inviteUrl);
      }
    },
    onError: (error: unknown) => {
      const msg =
        error instanceof Error ? error.message : 'Failed to invite user';
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      toast.success('User deleted');
      queryClient.invalidateQueries({ queryKey: ['access', 'users'] });
      setUserToDelete(null);
    },
    onError: (error: unknown) => {
      const msg =
        error instanceof Error ? error.message : 'Failed to delete user';
      toast.error(msg);
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({
      userId,
      newRoleId,
    }: {
      userId: string;
      newRoleId: string;
    }) => updateUserRole(userId, newRoleId),
    onSuccess: () => {
      toast.success('Role updated');
      queryClient.invalidateQueries({ queryKey: ['access', 'users'] });
    },
    onError: (error: unknown) => {
      const msg =
        error instanceof Error ? error.message : 'Failed to update role';
      toast.error(msg);
    },
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !roleId) {
      toast.error('Email and Role are required');
      return;
    }
    inviteMutation.mutate({ email, firstName, lastName, roleId });
  };

  if (isLoading && !usersData) {
    return (
      <div className="text-center text-muted-foreground py-8">Loading...</div>
    );
  }

  return (
    <div className="space-y-4">
      {isAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => setIsInviteOpen(true)} className="gap-1.5">
            + Invite
          </Button>
          <Modal
            isOpen={isInviteOpen}
            onClose={() => setIsInviteOpen(false)}
            title="Invite User"
            showFooter={false}
          >
            <form
              method="POST"
              onSubmit={handleInvite}
              className="space-y-4 pt-2"
            >
              <div className="space-y-1.5">
                <label htmlFor="email">
                  <Typography
                    as="span"
                    variant="label"
                    className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                  >
                    Email *
                  </Typography>
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(val: string) => setEmail(val)}
                  placeholder="user@example.com"
                  variant="default"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="firstName">
                    <Typography
                      as="span"
                      variant="label"
                      className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                    >
                      First Name
                    </Typography>
                  </label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(val: string) => setFirstName(val)}
                    placeholder="John"
                    variant="default"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="lastName">
                    <Typography
                      as="span"
                      variant="label"
                      className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                    >
                      Last Name
                    </Typography>
                  </label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(val: string) => setLastName(val)}
                    placeholder="Doe"
                    variant="default"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Typography
                  variant="label"
                  className="text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                >
                  Role *
                </Typography>
                <div>
                  <Dropdown
                    trigger={
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        {roles.find((r) => r.id === roleId)?.name ||
                          'Select a role'}
                      </Button>
                    }
                  >
                    {roles.map((r) => (
                      <DropdownItem key={r.id} onSelect={() => setRoleId(r.id)}>
                        {r.name}
                      </DropdownItem>
                    ))}
                  </Dropdown>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsInviteOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={inviteMutation.isPending || !email || !roleId}
                >
                  {inviteMutation.isPending ? 'Sending...' : 'Send Invite'}
                </Button>
              </div>
            </form>
          </Modal>

          <Modal
            isOpen={!!devInviteUrl}
            onClose={() => setDevInviteUrl(null)}
            title="Development Mode: Invite Link"
            showFooter={true}
            confirmText="Copy Link"
            cancelText="Close"
            onConfirm={() => {
              navigator.clipboard.writeText(devInviteUrl || '');
              toast.success('Copied to clipboard');
            }}
            onCancel={() => setDevInviteUrl(null)}
          >
            <div className="space-y-4 pt-2">
              <p className="text-sm text-muted-foreground">
                Since SMTP is not configured in development, you can use this
                link to accept the invitation:
              </p>
              <div className="p-3 border border-border rounded-lg bg-muted/30 font-mono text-xs break-all text-foreground">
                {devInviteUrl || ''}
              </div>
            </div>
          </Modal>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <Modal
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        title="Delete User"
        showFooter={true}
        confirmText={deleteMutation.isPending ? 'Deleting...' : 'Delete'}
        cancelText="Cancel"
        onConfirm={() => userToDelete && deleteMutation.mutate(userToDelete.id)}
        onCancel={() => setUserToDelete(null)}
        colorScheme="destructive"
      >
        <div className="space-y-4 pt-2">
          <p className="text-sm text-muted-foreground">
            Are you sure you want to permanently delete{' '}
            <span className="font-semibold text-foreground">
              {userToDelete?.email}
            </span>
            ? This action cannot be undone.
          </p>
        </div>
      </Modal>

      <div className="border border-border rounded-xl overflow-hidden bg-card shadow-xs w-full max-w-full min-w-0">
        <DataTable
          columns={[
            { label: 'Email', key: 'email', sortable: true },
            { label: 'Name', key: 'name', sortable: true },
            { label: 'Status', key: 'status', sortable: true },
            { label: 'Role', key: 'role', sortable: true },
            { label: 'Created At', key: 'createdAt', sortable: true },
            ...(isAdmin
              ? [
                  {
                    label: 'Actions',
                    key: 'actions',
                    sortable: false,
                    align: 'right',
                  },
                ]
              : []),
          ]}
          rows={users.map((user) => ({
            email: (
              <span
                className="truncate max-w-[130px] sm:max-w-[200px] block font-mono text-xs"
                title={user.email}
              >
                {user.email}
              </span>
            ),
            name: (
              <span
                className="truncate max-w-[100px] sm:max-w-[160px] block"
                title={`${user.firstName} ${user.lastName}`}
              >
                {`${user.firstName} ${user.lastName}`}
              </span>
            ),
            status: (
              <Badge
                variant={
                  user.status === 'active'
                    ? 'success'
                    : user.status === 'pending'
                      ? 'warning'
                      : 'secondary'
                }
                size="sm"
                className="capitalize"
              >
                {user.status}
              </Badge>
            ),
            role: isAdmin ? (
              <Dropdown
                trigger={
                  <Button
                    variant="outline"
                    className="h-8 w-36 text-xs justify-start text-left font-normal"
                  >
                    {roles.find((r) => r.id === user.roleId)?.name || 'No role'}
                  </Button>
                }
              >
                {roles.map((r) => (
                  <DropdownItem
                    key={r.id}
                    onSelect={() =>
                      updateRoleMutation.mutate({
                        userId: user.id,
                        newRoleId: r.id,
                      })
                    }
                  >
                    {r.name}
                  </DropdownItem>
                ))}
              </Dropdown>
            ) : (
              <span className="text-muted-foreground text-sm">
                {roles.find((r) => r.id === user.roleId)?.name ?? '—'}
              </span>
            ),
            createdAt: <FormattedDate date={user.createdAt} />,
            ...(isAdmin
              ? {
                  actions: (
                    <div className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        aria-label={`Delete ${user.email}`}
                        onClick={() => setUserToDelete(user)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ),
                }
              : {}),
          }))}
          enableFiltering={true}
          manualFiltering={true}
          searchValue={search}
          filterPlaceholder="Search users..."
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
          pageCount={usersData?.meta?.pagination?.pageCount ?? 1}
          totalCount={usersData?.meta?.pagination?.total ?? users.length}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 20, 25, 50]}
          onPageSizeChange={(newSize: number) => {
            setPageSize(newSize);
            setPage(1);
          }}
          onPageChange={(newPage: number) => setPage(newPage)}
          emptyMessage={
            search
              ? 'No users match the search filter.'
              : 'No users configured yet.'
          }
        />
      </div>
    </div>
  );
}
