import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClipboardList, User } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

interface AdminProfile {
  full_name: string | null;
}

interface AuditLog {
  id: string;
  created_at: string;
  admin_id: string;
  action_type: "CREATE" | "UPDATE" | "DELETE" | "LOGIN";
  target_module: string;
  details: string;
  admin: AdminProfile | null;
}

interface AdminOption {
  id: string;
  full_name: string | null;
}

export default function AdminLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminList, setAdminList] = useState<AdminOption[]>([]);
  
  // Filters
  const [filterAdmin, setFilterAdmin] = useState("all");
  const [filterModule, setFilterModule] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch logs with admin profile info using proper join syntax
      const { data: logsData, error: logsError } = await supabase
        .from("audit_logs")
        .select(`
          id,
          created_at,
          admin_id,
          action_type,
          target_module,
          details,
          admin:profiles!audit_logs_admin_id_fkey(full_name)
        `)
        .order("created_at", { ascending: false })
        .limit(500);

      if (logsError) throw logsError;
      setLogs((logsData as AuditLog[]) || []);

      // Extract unique admins for filter
      const uniqueAdmins = new Map<string, AdminOption>();
      logsData?.forEach(log => {
        if (log.admin_id && !uniqueAdmins.has(log.admin_id)) {
          const adminData = log.admin as AdminProfile | null;
          uniqueAdmins.set(log.admin_id, {
            id: log.admin_id,
            full_name: adminData?.full_name || null
          });
        }
      });
      setAdminList(Array.from(uniqueAdmins.values()));
    } catch (error) {
      console.error("Error fetching audit logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const getAdminName = (log: AuditLog): string => {
    if (log.admin?.full_name) {
      return log.admin.full_name;
    }
    return "Unknown Admin";
  };

  const getActionBadge = (actionType: string) => {
    switch (actionType) {
      case "CREATE":
        return <Badge className="bg-green-500 hover:bg-green-600">Create</Badge>;
      case "UPDATE":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600 text-black">Update</Badge>;
      case "DELETE":
        return <Badge className="bg-red-500 hover:bg-red-600">Delete</Badge>;
      case "LOGIN":
        return <Badge className="bg-blue-500 hover:bg-blue-600">Login</Badge>;
      default:
        return <Badge variant="secondary">{actionType}</Badge>;
    }
  };

  const getModuleBadge = (module: string) => {
    const colors: Record<string, string> = {
      Alumni: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      Keuangan: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300",
      Berita: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Pengaturan: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
    };
    return (
      <Badge variant="outline" className={colors[module] || ""}>
        {module}
      </Badge>
    );
  };

  const filteredLogs = logs.filter(log => {
    if (filterAdmin !== "all" && log.admin_id !== filterAdmin) return false;
    if (filterModule !== "all" && log.target_module !== filterModule) return false;
    return true;
  });

  // Get unique modules from logs
  const uniqueModules = [...new Set(logs.map(log => log.target_module))];

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ClipboardList className="h-8 w-8" />
            Log Aktivitas
          </h1>
          <p className="text-muted-foreground">Riwayat aktivitas admin pada sistem</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm text-muted-foreground mb-1 block">Nama Admin</label>
              <Select value={filterAdmin} onValueChange={setFilterAdmin}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua Admin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Admin</SelectItem>
                  {adminList.map(admin => (
                    <SelectItem key={admin.id} value={admin.id}>
                      {admin.full_name || "Admin"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm text-muted-foreground mb-1 block">Modul</label>
              <Select value={filterModule} onValueChange={setFilterModule}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua Modul" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Modul</SelectItem>
                  {uniqueModules.map(module => (
                    <SelectItem key={module} value={module}>
                      {module}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Desktop: Logs Table */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[140px]">Waktu</TableHead>
                  <TableHead className="min-w-[120px]">Admin</TableHead>
                  <TableHead className="min-w-[80px]">Aksi</TableHead>
                  <TableHead className="min-w-[100px]">Modul</TableHead>
                  <TableHead className="min-w-[250px]">Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Belum ada log aktivitas
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map(log => (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm">
                        {format(new Date(log.created_at), "dd/MM/yyyy HH:mm", { locale: idLocale })}
                      </TableCell>
                      <TableCell className="font-medium">
                        {getAdminName(log)}
                      </TableCell>
                      <TableCell>
                        {getActionBadge(log.action_type)}
                      </TableCell>
                      <TableCell>
                        {getModuleBadge(log.target_module)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[300px] truncate">
                        {log.details}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Mobile: Log Cards */}
      <div className="md:hidden space-y-3">
        {filteredLogs.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Belum ada log aktivitas
            </CardContent>
          </Card>
        ) : (
          filteredLogs.map(log => (
            <Card key={log.id} className="overflow-hidden">
              <div className="p-4 space-y-3">
                {/* Header: Action Badge + Time */}
                <div className="flex items-center justify-between">
                  {getActionBadge(log.action_type)}
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(log.created_at), "dd/MM HH:mm", { locale: idLocale })}
                  </span>
                </div>
                
                {/* Body: Admin Name + Module */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-sm">{getAdminName(log)}</span>
                  </div>
                  <div>{getModuleBadge(log.target_module)}</div>
                </div>
                
                {/* Footer: Details */}
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {log.details}
                </p>
              </div>
            </Card>
          ))
        )}
      </div>

      <p className="text-sm text-muted-foreground text-center">
        Menampilkan {filteredLogs.length} dari {logs.length} log terbaru
      </p>
    </div>
  );
}