'use client';

import { useState, useEffect } from 'react';
import { Badge, Button, DataTable } from '@repo/shared-ui';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/shared-ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { apiFetch } from '@/lib/api-client';
import { API_PATHS } from '@/lib/constants/api-paths';

interface MfaRequestRecord {
  id: string;
  userId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  user?: {
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
  admin?: {
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

export function MfaRequestsTab() {
  const [requests, setRequests] = useState<MfaRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');

  const fetchRequests = async (status: string) => {
    try {
      setLoading(true);
      const endpoint = `${API_PATHS.ACCESS.MFA_REQUESTS}?status=${status}&pageSize=100`;
      const data = await apiFetch<{
        data: MfaRequestRecord[];
        meta: unknown;
      }>(endpoint);
      setRequests(data.data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to fetch MFA requests',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(activeTab);
  }, [activeTab]);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      setActionLoading(id);
      const endpoint =
        action === 'approve'
          ? API_PATHS.ACCESS.MFA_REQUEST_APPROVE(id)
          : API_PATHS.ACCESS.MFA_REQUEST_REJECT(id);

      await apiFetch(endpoint, { method: 'POST' });

      toast.success(`MFA request ${action}d successfully.`);

      await fetchRequests(activeTab);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Failed to ${action} request`,
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>MFA Reset Requests</CardTitle>
        <CardDescription>
          Review and approve or reject user requests to reset their Multi-Factor
          Authentication.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-muted/60 border border-border/60 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={cn(
              'px-3.5 py-1.5 rounded-md text-xs transition-all cursor-pointer font-medium',
              activeTab === 'pending'
                ? 'bg-background text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground',
            )}
            aria-pressed={activeTab === 'pending'}
          >
            Pending Requests
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={cn(
              'px-3.5 py-1.5 rounded-md text-xs transition-all cursor-pointer font-medium',
              activeTab === 'history'
                ? 'bg-background text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground',
            )}
            aria-pressed={activeTab === 'history'}
          >
            History
          </button>
        </div>

        <div className="mt-4">
          {activeTab === 'pending' &&
            (loading ? (
              <div className="p-8 text-center text-muted-foreground">
                Loading...
              </div>
            ) : requests.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground border rounded-md bg-muted/20">
                No pending MFA reset requests.
              </div>
            ) : (
              <div className="border rounded-md">
                <DataTable
                  columns={[
                    { label: 'User Email', key: 'email', sortable: true },
                    { label: 'Requested', key: 'requested', sortable: true },
                    { label: 'Actions', key: 'actions', sortable: false },
                  ]}
                  rows={requests.map((req) => ({
                    email: (
                      <div>
                        <div className="font-medium">
                          {req.user?.email || req.userId}
                        </div>
                        {(req.user?.firstName || req.user?.lastName) && (
                          <div className="text-sm text-muted-foreground">
                            {req.user.firstName} {req.user.lastName}
                          </div>
                        )}
                      </div>
                    ),
                    requested: new Intl.DateTimeFormat('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(req.createdAt)),
                    actions: (
                      <div className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={actionLoading === req.id}
                          onClick={() => handleAction(req.id, 'reject')}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          disabled={actionLoading === req.id}
                          onClick={() => handleAction(req.id, 'approve')}
                        >
                          Approve
                        </Button>
                      </div>
                    ),
                  }))}
                />
              </div>
            ))}

          {activeTab === 'history' &&
            (loading ? (
              <div className="p-8 text-center text-muted-foreground">
                Loading...
              </div>
            ) : requests.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground border rounded-md bg-muted/20">
                No history of MFA reset requests.
              </div>
            ) : (
              <div className="border rounded-md">
                <DataTable
                  columns={[
                    { label: 'User Email', key: 'email', sortable: true },
                    { label: 'Requested', key: 'requested', sortable: true },
                    { label: 'Status', key: 'status', sortable: true },
                    { label: 'Admin', key: 'admin', sortable: true },
                  ]}
                  rows={requests.map((req) => ({
                    email: (
                      <div className="font-medium">
                        {req.user?.email || req.userId}
                      </div>
                    ),
                    requested: new Intl.DateTimeFormat('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(req.createdAt)),
                    status: (
                      <Badge
                        variant={
                          req.status === 'approved'
                            ? 'success'
                            : req.status === 'rejected'
                              ? 'destructive'
                              : 'warning'
                        }
                        size="sm"
                      >
                        {req.status.charAt(0).toUpperCase() +
                          req.status.slice(1)}
                      </Badge>
                    ),
                    admin: req.admin?.email || 'System',
                  }))}
                />
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
