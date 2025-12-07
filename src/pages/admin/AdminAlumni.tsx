import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Trash2, Plus, Pencil, Key, Eye, Mail, Phone, Briefcase, MapPin, Calendar, Camera, User, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";

interface Profile {
  id: string;
  full_name: string | null;
  tahun_masuk: number | null;
  tahun_keluar: number | null;
  job: string | null;
  is_verified: boolean | null;
  phone: string | null;
  address: string | null;
  avatar_url: string | null;
  email?: string;
  isAdmin?: boolean;
}

export default function AdminAlumni() {
  const [pendingAlumni, setPendingAlumni] = useState<Profile[]>([]);
  const [verifiedAlumni, setVerifiedAlumni] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [viewingProfile, setViewingProfile] = useState<Profile | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    full_name: "",
    tahun_masuk: "",
    tahun_keluar: "",
    phone: "",
    job: "",
    address: "",
    role: "alumni" as "alumni" | "admin",
  });
  const [originalEmail, setOriginalEmail] = useState("");
  const [originalRole, setOriginalRole] = useState<"alumni" | "admin">("alumni");

  useEffect(() => {
    fetchAlumni();
  }, []);

  const fetchAlumni = async () => {
    setLoading(true);
    try {
      const { data: pending } = await supabase
        .from("profiles")
        .select("id, full_name, tahun_masuk, tahun_keluar, job, is_verified, phone, address, avatar_url")
        .eq("is_verified", false);

      const { data: verified } = await supabase
        .from("profiles")
        .select("id, full_name, tahun_masuk, tahun_keluar, job, is_verified, phone, address, avatar_url")
        .eq("is_verified", true);

      // Collect all user IDs to fetch emails and roles
      const allProfiles = [...(pending || []), ...(verified || [])];
      const userIds = allProfiles.map(p => p.id);
      
      // Fetch emails via edge function
      let emailMap: Record<string, string> = {};
      if (userIds.length > 0) {
        try {
          const { data: emailData } = await supabase.functions.invoke('admin-get-users-emails', {
            body: { user_ids: userIds }
          });
          if (emailData?.emails) {
            emailMap = emailData.emails;
          }
        } catch (e) {
          console.error("Error fetching emails:", e);
        }
      }

      // Fetch admin roles
      let adminUserIds: Set<string> = new Set();
      if (userIds.length > 0) {
        try {
          const { data: rolesData } = await supabase
            .from("user_roles")
            .select("user_id")
            .eq("role", "admin");
          
          if (rolesData) {
            rolesData.forEach(r => adminUserIds.add(r.user_id));
          }
        } catch (e) {
          console.error("Error fetching roles:", e);
        }
      }

      // Merge emails and admin status into profiles
      const pendingWithEmails = (pending || []).map(p => ({ 
        ...p, 
        email: emailMap[p.id],
        isAdmin: adminUserIds.has(p.id)
      }));
      const verifiedWithEmails = (verified || []).map(p => ({ 
        ...p, 
        email: emailMap[p.id],
        isAdmin: adminUserIds.has(p.id)
      }));

      setPendingAlumni(pendingWithEmails);
      setVerifiedAlumni(verifiedWithEmails);
    } catch (error) {
      console.error("Error fetching alumni:", error);
      toast.error("Gagal memuat data alumni");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id: string) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_verified: true })
        .eq("id", id);

      if (error) throw error;

      toast.success("Alumni berhasil diverifikasi");
      fetchAlumni();
    } catch (error) {
      console.error("Error verifying alumni:", error);
      toast.error("Gagal memverifikasi alumni");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-delete-user', {
        body: { user_id: deleteId }
      });

      if (error) throw error;

      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success("Alumni berhasil dihapus");
      fetchAlumni();
    } catch (error: any) {
      console.error("Error deleting alumni:", error);
      toast.error(error.message || "Gagal menghapus alumni");
    } finally {
      setDeleteId(null);
    }
  };

  const handleCreateAlumni = async () => {
    if (!formData.email || !formData.password) {
      toast.error("Email dan password wajib diisi");
      return;
    }

    setCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-create-user', {
        body: {
          email: formData.email,
          password: formData.password,
          userData: {
            full_name: formData.full_name,
            tahun_masuk: formData.tahun_masuk ? parseInt(formData.tahun_masuk) : null,
            tahun_keluar: formData.tahun_keluar ? parseInt(formData.tahun_keluar) : null,
            phone: formData.phone,
            job: formData.job,
            address: formData.address,
          }
        }
      });

      if (error) throw error;

      toast.success("Alumni berhasil dibuat");
      setShowCreateDialog(false);
      setFormData({
        email: "",
        password: "",
        full_name: "",
        tahun_masuk: "",
        tahun_keluar: "",
        phone: "",
        job: "",
        address: "",
        role: "alumni",
      });
      fetchAlumni();
    } catch (error) {
      console.error("Error creating alumni:", error);
      toast.error("Gagal membuat alumni");
    } finally {
      setCreating(false);
    }
  };

  const handleEditAlumni = async () => {
    if (!editingProfile) return;

    setSaving(true);
    try {
      let avatarUrl = editingProfile.avatar_url;

      // Upload avatar if there's a new file
      if (avatarFile) {
        setUploadingAvatar(true);
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${editingProfile.id}-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile, { upsert: true });

        if (uploadError) {
          console.error("Upload error:", uploadError);
          toast.error("Gagal mengupload foto");
          setUploadingAvatar(false);
          setSaving(false);
          return;
        }

        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName);

        avatarUrl = urlData.publicUrl;
        setUploadingAvatar(false);
      }

      const emailChanged = formData.email !== originalEmail && formData.email.trim() !== "";
      const roleChanged = formData.role !== originalRole;
      
      const profileData = {
        full_name: formData.full_name,
        tahun_masuk: formData.tahun_masuk ? parseInt(formData.tahun_masuk) : null,
        tahun_keluar: formData.tahun_keluar ? parseInt(formData.tahun_keluar) : null,
        phone: formData.phone,
        job: formData.job,
        address: formData.address,
        avatar_url: avatarUrl,
      };

      // Use edge function if email or role changed
      if (emailChanged || roleChanged) {
        const { data, error } = await supabase.functions.invoke('admin-update-user', {
          body: { 
            user_id: editingProfile.id, 
            new_email: emailChanged ? formData.email : undefined,
            new_role: roleChanged ? formData.role : undefined,
            profile_data: profileData
          }
        });

        if (error) throw error;
        if (data?.error) throw new Error(data.error);
      } else {
        // Just update profile without email/role change
        const { error } = await supabase
          .from("profiles")
          .update(profileData)
          .eq("id", editingProfile.id);

        if (error) throw error;
      }

      toast.success("Data alumni berhasil diperbarui");
      setShowEditDialog(false);
      setEditingProfile(null);
      setAvatarFile(null);
      setAvatarPreview(null);
      fetchAlumni();
    } catch (error: any) {
      console.error("Error updating alumni:", error);
      toast.error(error.message || "Gagal memperbarui data alumni");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ukuran file maksimal 2MB");
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetPassword = async () => {
    if (!editingProfile || !newPassword) return;

    if (newPassword.length < 6) {
      toast.error("Password minimal 6 karakter");
      return;
    }

    setResettingPassword(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-reset-password', {
        body: { user_id: editingProfile.id, new_password: newPassword }
      });

      if (error) throw error;

      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success("Password berhasil diubah. Silakan informasikan ke alumni.");
      setShowResetPasswordDialog(false);
      setNewPassword("");
    } catch (error: any) {
      console.error("Error resetting password:", error);
      toast.error(error.message || "Gagal mereset password");
    } finally {
      setResettingPassword(false);
    }
  };

  const openEditDialog = (profile: Profile) => {
    setEditingProfile(profile);
    setOriginalEmail(profile.email || "");
    const currentRole = profile.isAdmin ? "admin" : "alumni";
    setOriginalRole(currentRole);
    setAvatarPreview(null);
    setAvatarFile(null);
    setFormData({
      email: profile.email || "",
      password: "",
      full_name: profile.full_name || "",
      tahun_masuk: profile.tahun_masuk?.toString() || "",
      tahun_keluar: profile.tahun_keluar?.toString() || "",
      phone: profile.phone || "",
      job: profile.job || "",
      address: profile.address || "",
      role: currentRole,
    });
    setShowEditDialog(true);
  };

  const openDetailDialog = (profile: Profile) => {
    setViewingProfile(profile);
    setShowDetailDialog(true);
  };

  const AlumniCard = ({ profile, showActions = true }: { profile: Profile; showActions?: boolean }) => {
    const isProfileIncomplete = !profile.full_name;
    const displayName = profile.full_name || profile.email || "Email tidak tersedia";
    
    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => openDetailDialog(profile)}>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-lg">
                  {displayName}
                </h3>
                {profile.isAdmin && (
                  <Badge className="bg-primary text-primary-foreground text-xs">
                    Admin
                  </Badge>
                )}
                {isProfileIncomplete && (
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 text-xs">
                    Data Belum Lengkap
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {(profile.tahun_masuk || profile.tahun_keluar) && (
                  <Badge variant="outline" className="text-xs">
                    {profile.tahun_masuk && profile.tahun_keluar 
                      ? `${profile.tahun_masuk} - ${profile.tahun_keluar}`
                      : profile.tahun_masuk 
                      ? `Masuk: ${profile.tahun_masuk}`
                      : `Keluar: ${profile.tahun_keluar}`}
                  </Badge>
                )}
                {profile.job && (
                  <span className="text-sm text-muted-foreground">{profile.job}</span>
                )}
              </div>
              {profile.phone && (
                <p className="text-xs text-muted-foreground mt-1">{profile.phone}</p>
              )}
            </div>
          {showActions && (
            <div className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
              {!profile.is_verified && (
                <Button
                  size="sm"
                  onClick={() => handleVerify(profile.id)}
                  className="bg-primary hover:bg-primary/90"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Verifikasi
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => openEditDialog(profile)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setDeleteId(profile.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-full" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Alumni</h1>
          <p className="text-muted-foreground">Kelola data alumni dan verifikasi akun baru</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Alumni
        </Button>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="pending">
            Verifikasi Baru ({pendingAlumni.length})
          </TabsTrigger>
          <TabsTrigger value="verified">
            Data Alumni ({verifiedAlumni.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingAlumni.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Tidak ada alumni yang menunggu verifikasi
              </CardContent>
            </Card>
          ) : (
            pendingAlumni.map((profile) => (
              <AlumniCard key={profile.id} profile={profile} />
            ))
          )}
        </TabsContent>

        <TabsContent value="verified" className="space-y-4 mt-6">
          {verifiedAlumni.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Belum ada alumni yang terverifikasi
              </CardContent>
            </Card>
          ) : (
            verifiedAlumni.map((profile) => (
              <AlumniCard key={profile.id} profile={profile} showActions={true} />
            ))
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Alumni?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Data alumni akan dihapus permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tambah Alumni Baru</DialogTitle>
            <DialogDescription>
              Buat akun alumni baru dengan mengisi form di bawah ini
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="alumni@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="full_name">Nama Lengkap</Label>
              <Input
                id="full_name"
                placeholder="Nama lengkap alumni"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tahun_masuk">Tahun Masuk</Label>
              <Input
                id="tahun_masuk"
                type="number"
                placeholder="2015"
                value={formData.tahun_masuk}
                onChange={(e) => setFormData({ ...formData, tahun_masuk: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tahun_keluar">Tahun Keluar</Label>
              <Input
                id="tahun_keluar"
                type="number"
                placeholder="2021"
                value={formData.tahun_keluar}
                onChange={(e) => setFormData({ ...formData, tahun_keluar: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">No HP</Label>
              <Input
                id="phone"
                placeholder="08123456789"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="job">Pekerjaan</Label>
              <Input
                id="job"
                placeholder="Guru, Pengusaha, dll"
                value={formData.job}
                onChange={(e) => setFormData({ ...formData, job: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Alamat</Label>
              <Textarea
                id="address"
                placeholder="Alamat lengkap"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Batal
            </Button>
            <Button onClick={handleCreateAlumni} disabled={creating}>
              {creating ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Data Alumni</DialogTitle>
            <DialogDescription>
              Perbarui informasi alumni
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Avatar Upload Section */}
            <div className="flex flex-col items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleAvatarChange}
              />
              <div className="relative">
                <Avatar className="h-24 w-24 border-2 border-border">
                  <AvatarImage 
                    src={avatarPreview || editingProfile?.avatar_url || undefined} 
                    alt="Avatar" 
                  />
                  <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                    {editingProfile?.full_name?.charAt(0)?.toUpperCase() || <User className="h-10 w-10" />}
                  </AvatarFallback>
                </Avatar>
                {uploadingAvatar && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-full">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
              >
                <Camera className="h-4 w-4 mr-2" />
                Ubah Foto
              </Button>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="edit_email">Email</Label>
              <Input
                id="edit_email"
                type="email"
                placeholder="alumni@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                ⚠️ Ubah email hanya jika alumni kehilangan akses ke email lama.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_full_name">Nama Lengkap</Label>
              <Input
                id="edit_full_name"
                placeholder="Nama lengkap alumni"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_tahun_masuk">Tahun Masuk</Label>
              <Input
                id="edit_tahun_masuk"
                type="number"
                placeholder="2015"
                value={formData.tahun_masuk}
                onChange={(e) => setFormData({ ...formData, tahun_masuk: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_tahun_keluar">Tahun Keluar</Label>
              <Input
                id="edit_tahun_keluar"
                type="number"
                placeholder="2021"
                value={formData.tahun_keluar}
                onChange={(e) => setFormData({ ...formData, tahun_keluar: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_phone">No HP</Label>
              <Input
                id="edit_phone"
                placeholder="08123456789"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_job">Pekerjaan</Label>
              <Input
                id="edit_job"
                placeholder="Guru, Pengusaha, dll"
                value={formData.job}
                onChange={(e) => setFormData({ ...formData, job: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_address">Alamat</Label>
              <Textarea
                id="edit_address"
                placeholder="Alamat lengkap"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            {/* Role Selector */}
            <div className="space-y-2">
              <Label htmlFor="edit_role">Hak Akses / Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value: "alumni" | "admin") => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger id="edit_role">
                  <SelectValue placeholder="Pilih role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alumni">Alumni</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
              {formData.role === "admin" && (
                <Alert variant="destructive" className="mt-2">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    Hati-hati! Administrator memiliki akses penuh ke sistem keuangan dan data user.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setNewPassword("");
                setShowResetPasswordDialog(true);
              }}
              className="w-full sm:w-auto"
            >
              <Key className="h-4 w-4 mr-2" />
              Reset Password
            </Button>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={() => setShowEditDialog(false)} className="flex-1 sm:flex-initial">
                Batal
              </Button>
              <Button onClick={handleEditAlumni} disabled={saving} className="flex-1 sm:flex-initial">
                {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Menyimpan...</> : "Simpan"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail View Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Alumni</DialogTitle>
            <DialogDescription>
              Informasi lengkap profil alumni
            </DialogDescription>
          </DialogHeader>
          {viewingProfile && (
            <div className="space-y-6 py-4">
              {/* Status Badge */}
              <div className="flex items-center gap-2">
                <Badge variant={viewingProfile.is_verified ? "default" : "secondary"}>
                  {viewingProfile.is_verified ? "Terverifikasi" : "Menunggu Verifikasi"}
                </Badge>
              </div>

              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">Informasi Pribadi</h3>
                
                <div className="grid gap-4">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-primary font-semibold text-lg">
                        {viewingProfile.full_name?.charAt(0)?.toUpperCase() || "?"}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Nama Lengkap</p>
                      <p className="font-medium">{viewingProfile.full_name || "-"}</p>
                    </div>
                  </div>

                  {viewingProfile.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{viewingProfile.email}</p>
                      </div>
                    </div>
                  )}

                  {viewingProfile.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">No. HP</p>
                        <p className="font-medium">{viewingProfile.phone}</p>
                      </div>
                    </div>
                  )}

                  {(viewingProfile.tahun_masuk || viewingProfile.tahun_keluar) && (
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Periode Mondok</p>
                        <p className="font-medium">
                          {viewingProfile.tahun_masuk && viewingProfile.tahun_keluar 
                            ? `${viewingProfile.tahun_masuk} - ${viewingProfile.tahun_keluar}`
                            : viewingProfile.tahun_masuk 
                            ? `Masuk: ${viewingProfile.tahun_masuk}`
                            : `Keluar: ${viewingProfile.tahun_keluar}`}
                        </p>
                      </div>
                    </div>
                  )}

                  {viewingProfile.job && (
                    <div className="flex items-start gap-3">
                      <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Pekerjaan</p>
                        <p className="font-medium">{viewingProfile.job}</p>
                      </div>
                    </div>
                  )}

                  {viewingProfile.address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Alamat</p>
                        <p className="font-medium">{viewingProfile.address}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDetailDialog(false);
                  if (viewingProfile) {
                    openEditDialog(viewingProfile);
                  }
                }}
                className="flex-1"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (viewingProfile) {
                    setDeleteId(viewingProfile.id);
                    setShowDetailDialog(false);
                  }
                }}
                className="flex-1"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Hapus
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={showResetPasswordDialog} onOpenChange={setShowResetPasswordDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Reset Password Manual</DialogTitle>
            <DialogDescription>
              Masukkan password baru untuk {editingProfile?.full_name || editingProfile?.email || "pengguna ini"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new_password">Password Baru</Label>
              <Input
                id="new_password"
                type="password"
                placeholder="Minimal 6 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResetPasswordDialog(false)}>
              Batal
            </Button>
            <Button 
              onClick={handleResetPassword} 
              disabled={resettingPassword || newPassword.length < 6}
            >
              {resettingPassword ? "Menyimpan..." : "Simpan Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
