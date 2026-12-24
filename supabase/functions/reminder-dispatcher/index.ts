import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST" && req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: "Missing Supabase service configuration" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: queuedCount, error: rpcError } = await admin.rpc("enqueue_due_reminders");
  if (rpcError) {
    return new Response(JSON.stringify({ error: rpcError.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const nowIso = new Date().toISOString();
  const { data: pendingRows, error: fetchError } = await admin
    .from("notifications")
    .select("id, user_id, title, body, deep_link, attempt_count")
    .eq("delivery_status", "pending")
    .lte("scheduled_for", nowIso)
    .limit(100);

  if (fetchError) {
    return new Response(JSON.stringify({ error: fetchError.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  let processed = 0;
  for (const row of pendingRows ?? []) {
    await admin
      .from("notifications")
      .update({
        delivery_status: "delivered",
        delivered_at: nowIso,
        attempt_count: (row.attempt_count ?? 0) + 1,
      })
      .eq("id", row.id);
    processed += 1;
  }

  return new Response(
    JSON.stringify({ ok: true, queued: queuedCount ?? 0, delivered: processed, checked_at: nowIso }),
    { headers: { "Content-Type": "application/json" } }
  );
});
