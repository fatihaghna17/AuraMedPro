import { extractAuthToken, verifyJwt } from '../auth/_utils';

interface Env {
  DB: D1Database;
  AUTH_JWT_SECRET?: string;
}

const DEFAULT_JWT_SECRET = 'auramedpro-jwt-secret-dev-2026-key-fixed-fallback';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, DELETE, OPTIONS',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export const onRequestOptions: PagesFunction = async () => {
  return new Response(null, { headers: corsHeaders });
};

// GET /api/study-groups/:id
export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const groupId = params.id as string;

  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Database D1 belum terhubung' }), { status: 500, headers: corsHeaders });
  }

  try {
    const group: any = await env.DB.prepare(`
      SELECT sg.id, sg.name, sg.description, sg.invite_code, sg.creator_id, sg.created_at, p.username as creator_name
      FROM study_groups sg
      LEFT JOIN profiles p ON sg.creator_id = p.id
      WHERE sg.id = ?
    `).bind(groupId).first();

    if (!group) {
      return new Response(JSON.stringify({ error: 'Grup tidak ditemukan' }), { status: 404, headers: corsHeaders });
    }

    const { results: members } = await env.DB.prepare(`
      SELECT sgm.user_id, sgm.joined_at, p.username
      FROM study_group_members sgm
      LEFT JOIN profiles p ON sgm.user_id = p.id
      WHERE sgm.group_id = ?
      ORDER BY sgm.joined_at ASC
    `).bind(groupId).all();

    return new Response(JSON.stringify({ group, members: members || [] }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: corsHeaders });
  }
};

// DELETE /api/study-groups/:id?member_id=<userId>
// Kick a member from the study group (creator or admin only)
export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const groupId = params.id as string;

  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Database D1 belum terhubung' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const token = extractAuthToken(request);
    const jwtSecret = env.AUTH_JWT_SECRET || DEFAULT_JWT_SECRET;
    const payload = token ? await verifyJwt(token, jwtSecret) : null;
    if (!payload?.sub) {
      return new Response(JSON.stringify({ error: 'Silakan login terlebih dahulu.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const requesterId = payload.sub;

    const url = new URL(request.url);
    let memberId = url.searchParams.get('member_id') || '';
    if (!memberId) {
      try {
        const body = (await request.json()) as any;
        memberId = body?.member_id || '';
      } catch {
        // Ignore empty/non-JSON body
      }
    }

    if (!memberId) {
      return new Response(JSON.stringify({ error: 'member_id dibutuhkan' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const group: any = await env.DB.prepare(
      `SELECT id, name, creator_id FROM study_groups WHERE id = ?`
    ).bind(groupId).first();

    if (!group) {
      return new Response(JSON.stringify({ error: 'Grup tidak ditemukan' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const requesterProfile: any = await env.DB.prepare(
      `SELECT role, username FROM profiles WHERE id = ?`
    ).bind(requesterId).first();

    const requesterUsername = (requesterProfile?.username || '').toLowerCase();
    const isAdmin =
      requesterProfile?.role === 'admin' ||
      requesterProfile?.role === 'super_admin' ||
      requesterUsername === 'admin' ||
      requesterUsername === 'fatih17';
    const isCreator = group.creator_id === requesterId;

    if (!isCreator && !isAdmin) {
      return new Response(JSON.stringify({ error: 'Hanya pembuat grup yang dapat mengeluarkan anggota' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (memberId === group.creator_id) {
      return new Response(JSON.stringify({ error: 'Pembuat grup tidak dapat dikeluarkan' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (memberId === requesterId) {
      return new Response(JSON.stringify({ error: 'Anda tidak dapat mengeluarkan diri sendiri' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const existingMember: any = await env.DB.prepare(
      `SELECT user_id FROM study_group_members WHERE group_id = ? AND user_id = ?`
    ).bind(groupId, memberId).first();

    if (!existingMember) {
      return new Response(JSON.stringify({ error: 'Anggota tidak ditemukan di grup ini' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await env.DB.prepare(
      `DELETE FROM study_group_members WHERE group_id = ? AND user_id = ?`
    ).bind(groupId, memberId).run();

    return new Response(JSON.stringify({ success: true, removed_user_id: memberId }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};
