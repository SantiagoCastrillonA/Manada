// Called every minute by pg_cron (via pg_net). Claims due reminders and fans them out as Web Push.
// Secrets (never in the repo): CRON_SECRET, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected by the platform.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const encoder = new TextEncoder();

// Constant time: compare fixed-length SHA-256 digests instead of the raw strings.
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all(
    [a, b].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(s)))),
  );
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

type Claimed = {
  reminder_id: string;
  pet_id: string;
  household_id: string;
  kind: string;
  title: string;
  body: string | null;
};
type Sub = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string };

Deno.serve(async (req) => {
  const secret = Deno.env.get("CRON_SECRET");
  const given = req.headers.get("x-cron-secret");
  if (!secret || !given || !(await safeEqual(given, secret))) {
    return json({ error: "unauthorized" }, 401);
  }

  webpush.setVapidDetails(
    Deno.env.get("VAPID_SUBJECT")!,
    Deno.env.get("VAPID_PUBLIC_KEY")!,
    Deno.env.get("VAPID_PRIVATE_KEY")!,
  );
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  const { data, error } = await db.rpc("claim_due_reminders");
  if (error) {
    console.error("claim_due_reminders", error.message);
    return json({ error: "claim_failed" }, 500);
  }
  const claimed = (data ?? []) as Claimed[];
  const counts = { claimed: claimed.length, sent: 0, removed: 0, failed: 0 };
  if (claimed.length === 0) return json(counts);

  // household -> subscriptions of members who have notifications on.
  const households = [...new Set(claimed.map((r) => r.household_id))];
  const { data: members, error: membersError } = await db
    .from("household_members")
    .select("household_id, user_id")
    .in("household_id", households)
    .eq("notifications_enabled", true);
  if (membersError) {
    console.error("household_members", membersError.message);
    return json({ ...counts, error: "members_failed" }, 500);
  }
  const userIds = [...new Set((members ?? []).map((m) => m.user_id))];
  const { data: subs, error: subsError } = userIds.length
    ? await db.from("push_subscriptions").select("id, user_id, endpoint, p256dh, auth").in("user_id", userIds)
    : { data: [] as Sub[], error: null };
  if (subsError) {
    console.error("push_subscriptions", subsError.message);
    return json({ ...counts, error: "subscriptions_failed" }, 500);
  }

  const gone: string[] = [];
  const ok: string[] = [];
  await Promise.all(claimed.flatMap((r) => {
    const recipients = new Set((members ?? []).filter((m) => m.household_id === r.household_id).map((m) => m.user_id));
    const payload = JSON.stringify({
      title: r.title,
      body: r.body,
      url: r.kind === "medication" ? `/recordatorios/${r.reminder_id}` : `/mascotas/${r.pet_id}`,
      reminder_id: r.reminder_id,
      kind: r.kind,
    });
    return ((subs ?? []) as Sub[]).filter((s) => recipients.has(s.user_id)).map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3600 });
        ok.push(s.id);
        counts.sent++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          gone.push(s.id);
          counts.removed++;
        } else {
          // No retry: the reminder was already advanced.
          console.error("push failed", status ?? (e as Error).message);
          counts.failed++;
        }
      }
    });
  }));

  if (gone.length) await db.from("push_subscriptions").delete().in("id", gone);
  if (ok.length) await db.from("push_subscriptions").update({ last_used_at: new Date().toISOString() }).in("id", ok);
  return json(counts);
});
