import * as React from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert, Activity, ChevronLeft, ChevronRight, UserCircle } from "lucide-react";
import { format } from "date-fns";
import { useGetAuditLogs } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-provider";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [page, setPage] = React.useState(1);
  const limit = 10;

  const { data, isLoading } = useGetAuditLogs({ page, limit });

  if (!user) return <Redirect href="/" />;
  if (user.role !== 'admin') return <Redirect href="/dashboard" />;

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-serif font-bold text-foreground">Admin Console</h1>
            <p className="text-muted-foreground mt-2 text-lg">System-wide authentication audit logs.</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-4 rounded-xl border shadow-sm">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Total Events</div>
              <div className="text-xl font-bold">{data?.total || 0}</div>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Audit Logs</CardTitle>
            <CardDescription>Chronological record of authentication attempts</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
               <div className="flex items-center justify-center p-12">
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
               </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-muted-foreground border-b uppercase">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Timestamp</th>
                        <th className="px-6 py-4 font-semibold">User</th>
                        <th className="px-6 py-4 font-semibold">Event Type</th>
                        <th className="px-6 py-4 font-semibold">IP Address</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {data?.logs.map((log) => (
                        <tr key={log.id} className="bg-card hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                            {format(new Date(log.timestamp), 'MMM d, HH:mm:ss')}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <UserCircle className="w-8 h-8 text-primary/40" />
                              <div>
                                <div className="font-medium text-foreground">{log.full_name || 'Unknown'}</div>
                                <div className="text-xs text-muted-foreground">{log.student_id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border">
                              {log.event_type.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono text-xs text-muted-foreground">
                            {log.ip_address}
                          </td>
                          <td className="px-6 py-4">
                            {log.status === 'success' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                Success
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                                Failed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {data?.logs.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                            <ShieldAlert className="w-8 h-8 mx-auto mb-2 opacity-30" />
                            No audit logs found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {data?.logs.length || 0} of {data?.total || 0} results
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </Button>
                    <div className="text-sm font-medium px-4 py-2 bg-muted/50 rounded-lg">
                      Page {page}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setPage(p => p + 1)}
                      disabled={!data || data.logs.length < limit}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
