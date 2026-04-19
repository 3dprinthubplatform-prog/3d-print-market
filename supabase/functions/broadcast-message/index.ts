import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SUPERUSER_EMAIL = "3dprinthubplatform@gmail.com";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (user.email !== SUPERUSER_EMAIL) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { text } = await req.json();
    if (!text || !text.trim()) {
      return new Response(JSON.stringify({ error: "Message text is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: profiles, error: profilesError } = await adminClient
      .from("profiles")
      .select("id")
      .neq("id", user.id);

    if (profilesError) {
      return new Response(JSON.stringify({ error: profilesError.message }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!profiles || profiles.length === 0) {
      return new Response(JSON.stringify({ sent: 0, failed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = new Date().toISOString();
    const adminId = user.id;

    const convInserts = profiles.map((profile) => {
      const p1 = adminId < profile.id ? adminId : profile.id;
      const p2 = adminId < profile.id ? profile.id : adminId;
      return { participant_1_id: p1, participant_2_id: p2, last_message_at: now };
    });

    const { error: upsertErr } = await adminClient
      .from("conversations")
      .upsert(convInserts, { onConflict: "participant_1_id,participant_2_id", ignoreDuplicates: false });

    if (upsertErr) {
      return new Response(JSON.stringify({ error: upsertErr.message }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const convPairs = profiles.map((profile) => {
      const p1 = adminId < profile.id ? adminId : profile.id;
      const p2 = adminId < profile.id ? profile.id : adminId;
      return `(participant_1_id.eq.${p1},participant_2_id.eq.${p2})`;
    });

    const { data: conversations, error: convsErr } = await adminClient
      .from("conversations")
      .select("id, participant_1_id, participant_2_id")
      .or(convPairs.join(","));

    if (convsErr || !conversations) {
      return new Response(JSON.stringify({ error: convsErr?.message ?? "Failed to fetch conversations" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const convMap = new Map<string, string>();
    for (const conv of conversations) {
      const key = [conv.participant_1_id, conv.participant_2_id].sort().join(":");
      convMap.set(key, conv.id);
    }

    const messageInserts = profiles
      .map((profile) => {
        const key = [adminId, profile.id].sort().join(":");
        const convId = convMap.get(key);
        if (!convId) return null;
        return { conversation_id: convId, sender_id: adminId, text: text.trim() };
      })
      .filter(Boolean);

    if (messageInserts.length === 0) {
      return new Response(JSON.stringify({ sent: 0, failed: profiles.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const BATCH_SIZE = 500;
    let sent = 0;
    let failed = 0;

    for (let i = 0; i < messageInserts.length; i += BATCH_SIZE) {
      const batch = messageInserts.slice(i, i + BATCH_SIZE);
      const { error: msgErr } = await adminClient.from("messages").insert(batch);
      if (msgErr) {
        failed += batch.length;
      } else {
        sent += batch.length;
      }
    }

    return new Response(JSON.stringify({ sent, failed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
