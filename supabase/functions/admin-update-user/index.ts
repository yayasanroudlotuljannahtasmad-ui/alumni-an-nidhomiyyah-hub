import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify the requesting user is an admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('No authorization header provided');
      return new Response(
        JSON.stringify({ error: 'No authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client with the user's token to verify admin role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Get the requesting user
    const { data: { user: requestingUser }, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !requestingUser) {
      console.error('Error getting requesting user:', userError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if requesting user is admin
    const { data: roles, error: rolesError } = await supabaseUser
      .from('user_roles')
      .select('role')
      .eq('user_id', requestingUser.id);

    if (rolesError) {
      console.error('Error checking roles:', rolesError);
      return new Response(
        JSON.stringify({ error: 'Error checking permissions' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isAdmin = roles?.some((r) => r.role === 'admin');
    if (!isAdmin) {
      console.error('User is not an admin');
      return new Response(
        JSON.stringify({ error: 'Only admins can update user data' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    const { user_id, new_email, profile_data, new_role } = await req.json();

    if (!user_id) {
      return new Response(
        JSON.stringify({ error: 'user_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create admin client for privileged operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Get target user info for audit log
    const { data: targetProfile } = await supabaseAdmin
      .from('profiles')
      .select('full_name')
      .eq('id', user_id)
      .single();

    const targetName = targetProfile?.full_name || 'Unknown';
    const auditDetails: string[] = [];

    // Update email if provided and different
    if (new_email) {
      console.log(`Updating email for user ${user_id} to ${new_email}`);
      
      const { error: updateEmailError } = await supabaseAdmin.auth.admin.updateUserById(
        user_id,
        { 
          email: new_email, 
          email_confirm: true // Auto-confirm since admin is making the change
        }
      );

      if (updateEmailError) {
        console.error('Error updating email:', updateEmailError);
        return new Response(
          JSON.stringify({ error: `Gagal mengubah email: ${updateEmailError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      auditDetails.push(`Email diubah ke ${new_email}`);
      console.log(`Email updated successfully for user ${user_id}`);
    }

    // Update role if provided
    if (new_role && (new_role === 'admin' || new_role === 'bendahara' || new_role === 'alumni')) {
      console.log(`Updating role for user ${user_id} to ${new_role}`);

      const { data: currentRoles, error: fetchRolesError } = await supabaseAdmin
        .from('user_roles')
        .select('id, role')
        .eq('user_id', user_id);

      if (fetchRolesError) {
        console.error('Error fetching current roles:', fetchRolesError);
        return new Response(
          JSON.stringify({ error: `Gagal mengambil data role: ${fetchRolesError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const hasAdminRole = currentRoles?.some(r => r.role === 'admin');
      const hasBendaharaRole = currentRoles?.some(r => r.role === 'bendahara');

      if (new_role === 'admin' && !hasAdminRole) {
        const { error: addRoleError } = await supabaseAdmin
          .from('user_roles')
          .insert({ user_id, role: 'admin' });
        if (addRoleError) {
          return new Response(
            JSON.stringify({ error: `Gagal menambahkan role admin: ${addRoleError.message}` }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        auditDetails.push('Role diubah menjadi Admin');
      } else if (new_role === 'bendahara') {
        if (hasAdminRole) {
          await supabaseAdmin.from('user_roles').delete().eq('user_id', user_id).eq('role', 'admin');
        }
        if (!hasBendaharaRole) {
          const { error: addBendaharaError } = await supabaseAdmin
            .from('user_roles')
            .insert({ user_id, role: 'bendahara' });
          if (addBendaharaError) {
            return new Response(
              JSON.stringify({ error: `Gagal menambahkan role bendahara: ${addBendaharaError.message}` }),
              { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }
        auditDetails.push('Role diubah menjadi Bendahara');
      } else if (new_role === 'alumni') {
        if (hasAdminRole) {
          await supabaseAdmin.from('user_roles').delete().eq('user_id', user_id).eq('role', 'admin');
        }
        if (hasBendaharaRole) {
          await supabaseAdmin.from('user_roles').delete().eq('user_id', user_id).eq('role', 'bendahara');
        }
        if (hasAdminRole || hasBendaharaRole) {
          auditDetails.push('Role diubah menjadi Alumni');
        }
      }
    }

    // Update profile data if provided
    if (profile_data && Object.keys(profile_data).length > 0) {
      console.log(`Updating profile for user ${user_id}:`, profile_data);
      
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .update(profile_data)
        .eq('id', user_id);

      if (profileError) {
        console.error('Error updating profile:', profileError);
        return new Response(
          JSON.stringify({ error: `Gagal memperbarui profil: ${profileError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Add profile changes to audit details
      const profileChanges = Object.keys(profile_data).map(key => {
        const labels: Record<string, string> = {
          full_name: 'Nama',
          phone: 'Telepon',
          address: 'Alamat',
          job: 'Pekerjaan',
          tahun_masuk: 'Tahun Masuk',
          tahun_keluar: 'Tahun Keluar',
          is_verified: 'Status Verifikasi',
        };
        return labels[key] || key;
      });
      if (profileChanges.length > 0) {
        auditDetails.push(`Data diubah: ${profileChanges.join(', ')}`);
      }

      console.log(`Profile updated successfully for user ${user_id}`);
    }

    // Log audit entry if any changes were made
    if (auditDetails.length > 0) {
      const { error: auditError } = await supabaseAdmin
        .from('audit_logs')
        .insert({
          admin_id: requestingUser.id,
          action_type: 'UPDATE',
          target_module: 'Alumni',
          details: `Memperbarui data alumni "${targetName}": ${auditDetails.join('; ')}`
        });

      if (auditError) {
        console.error('Error creating audit log:', auditError);
        // Don't fail the request if audit log fails
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Data alumni berhasil diperbarui' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in admin-update-user function:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
