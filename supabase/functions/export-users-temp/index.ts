import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const authorization = req.headers.get('Authorization')
  if (!authorization?.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Unauthorized' }, 401)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: 'Server configuration is incomplete' }, 500)
  }

  const token = authorization.slice('Bearer '.length)
  const callerClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: authorization } },
  })

  const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token)
  const userId = claimsData?.claims?.sub
  if (claimsError || typeof userId !== 'string') {
    return jsonResponse({ error: 'Unauthorized' }, 401)
  }

  const { data: adminRole, error: roleError } = await callerClient
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('role', 'admin')
    .maybeSingle()

  if (roleError) {
    console.error('Unable to verify export permissions')
    return jsonResponse({ error: 'Unable to verify permissions' }, 500)
  }
  if (!adminRole) {
    return jsonResponse({ error: 'Admin access required' }, 403)
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const exportedUsers: Array<Record<string, unknown>> = []
  const perPage = 1000

  for (let page = 1; ; page += 1) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage })
    if (error) {
      console.error('Unable to retrieve an auth user export page')
      return jsonResponse({ error: 'Unable to retrieve user data' }, 500)
    }

    const pageUsers = data.users ?? []
    exportedUsers.push(
      ...pageUsers.map((user) => ({
        id: user.id,
        email: user.email ?? null,
        phone: user.phone ?? null,
        user_metadata: user.user_metadata ?? {},
        app_metadata: user.app_metadata ?? {},
        email_confirmed_at: user.email_confirmed_at ?? null,
        created_at: user.created_at,
      })),
    )

    if (pageUsers.length < perPage) break
  }

  return jsonResponse(exportedUsers)
})