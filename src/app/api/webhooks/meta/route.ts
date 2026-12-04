import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function isValidMetaSignature(rawBody: string, signature: string | null) {
  const appSecret = process.env.META_APP_SECRET;
  if (!appSecret || !signature?.startsWith("sha256=")) return false;
  const expected = Buffer.from(
    "sha256=" + createHmac("sha256", appSecret).update(rawBody).digest("hex"),
  );
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

type InstagramChange = {
  field?: string;
  value?: {
    id?: string;
    text?: string;
    parent_id?: string;
    from?: { id?: string; username?: string };
    media?: { id?: string; media_product_type?: string };
    created_time?: number;
  };
};
type InstagramEntry = { id?: string; time?: number; changes?: InstagramChange[] };
type FAQ = { intent?: string; keywords?: string[]; answer?: string; enabled?: boolean };

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function matchVerifiedAnswer(comment: string, faq: FAQ[]) {
  const normalized = comment.toLocaleLowerCase("en").trim();
  if (!normalized || normalized.length > 2000) return null;
  const matches = faq.filter((item) =>
    item.enabled === true &&
    typeof item.answer === "string" &&
    item.answer.trim().length > 0 &&
    Array.isArray(item.keywords) &&
    item.keywords.some((keyword) => {
      const term = keyword.toLocaleLowerCase("en").trim();
      return term.length >= 2 && normalized.includes(term);
    }),
  );
  // Ambiguous matches must go to a human rather than guessing.
  if (matches.length !== 1) return null;
  const answer = matches[0].answer!.trim();
  return answer.length <= 1000 ? answer : null;
}

async function sendInstagramCommentReply(commentId: string, message: string) {
  const token = process.env.META_ACCESS_TOKEN;
  if (!token) throw new Error("META_ACCESS_TOKEN_MISSING");
  const version = process.env.META_GRAPH_API_VERSION || "v24.0";
  const body = new URLSearchParams({ message, access_token: token });
  const response = await fetch(
    `https://graph.facebook.com/${version}/${encodeURIComponent(commentId)}/replies`,
    { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body },
  );
  const result = await response.json().catch(() => ({})) as { id?: string; error?: { code?: number } };
  if (!response.ok || result.error || !result.id) {
    throw new Error(`META_REPLY_FAILED_${result.error?.code ?? response.status}`);
  }
  return result.id;
}

async function processComment(
  supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  row: { event_key: string; comment_id: string; media_id: string | null; account_id: string | null; comment_text: string | null },
) {
  const { data: claimed, error: claimError } = await supabase
    .from("meta_webhook_events")
    .update({ processing_status: "processing" })
    .eq("event_key", row.event_key)
    .eq("processing_status", "pending")
    .select("id")
    .maybeSingle();

  if (claimError || !claimed) return "skipped";

  const mark = async (status: "replied" | "needs_human" | "failed", extra: Record<string, unknown> = {}) => {
    await supabase.from("meta_webhook_events").update({
      processing_status: status,
      processed_at: new Date().toISOString(),
      ...extra,
    }).eq("event_key", row.event_key);
  };

  if (!row.media_id || !row.comment_text || !row.comment_id) {
    await mark("needs_human", { error_code: "MISSING_POST_OR_COMMENT_CONTEXT" });
    return "needs_human";
  }

  const { data: knowledge, error } = await supabase
    .from("instagram_post_knowledge")
    .select("account_id, faq, allow_public_replies, is_active")
    .eq("media_id", row.media_id)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !knowledge || !knowledge.allow_public_replies ||
      (knowledge.account_id && row.account_id && knowledge.account_id !== row.account_id)) {
    await mark("needs_human", { error_code: "POST_KNOWLEDGE_NOT_APPROVED" });
    return "needs_human";
  }

  const answer = matchVerifiedAnswer(row.comment_text, Array.isArray(knowledge.faq) ? knowledge.faq as FAQ[] : []);
  if (!answer) {
    await mark("needs_human", { error_code: "NO_UNAMBIGUOUS_VERIFIED_FAQ_MATCH" });
    return "needs_human";
  }

  try {
    const replyId = await sendInstagramCommentReply(row.comment_id, answer);
    await mark("replied", {
      reply_text: answer,
      reply_sent_at: new Date().toISOString(),
      error_code: null,
      payload: { reply_id: replyId },
    });
    return "replied";
  } catch (error) {
    const code = error instanceof Error ? error.message.slice(0, 80) : "REPLY_FAILED";
    await mark("failed", { error_code: code });
    return "failed";
  }
}

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("hub.mode");
  const token = request.nextUrl.searchParams.get("hub.verify_token");
  const challenge = request.nextUrl.searchParams.get("hub.challenge");
  const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN;
  if (mode === "subscribe" && verifyToken && token === verifyToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Webhook verification failed" }, { status: 403 });
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (!isValidMetaSignature(rawBody, request.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: { object?: string; entry?: InstagramEntry[] };
  try {
    payload = JSON.parse(rawBody) as { object?: string; entry?: InstagramEntry[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
  if (payload.object !== "instagram") {
    return NextResponse.json({ received: true, ignored: "unsupported_object" });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: "Webhook storage is not configured" }, { status: 503 });

  const rows = (payload.entry ?? []).flatMap((entry) =>
    (entry.changes ?? [])
      .filter((change) => change.field === "comments" && change.value?.id)
      .filter((change) => !change.value?.from?.id || change.value.from.id !== entry.id)
      .map((change) => {
        const value = change.value!;
        return {
          event_key: `instagram-comment:${value.id!}`,
          platform: "instagram",
          event_type: "comments",
          account_id: entry.id ?? null,
          comment_id: value.id!,
          media_id: value.media?.id ?? null,
          comment_text: value.text ?? null,
          commenter_id: value.from?.id ?? null,
          commenter_username: value.from?.username ?? null,
          parent_comment_id: value.parent_id ?? null,
          media_product_type: value.media?.media_product_type ?? null,
          event_timestamp: value.created_time
            ? new Date(value.created_time * 1000).toISOString()
            : entry.time ? new Date(entry.time * 1000).toISOString() : null,
          payload: { field: change.field, value },
        };
      }),
  );

  if (rows.length === 0) return NextResponse.json({ received: true, stored: 0 });

  const { error } = await supabase.from("meta_webhook_events")
    .upsert(rows, { onConflict: "event_key", ignoreDuplicates: true });
  if (error) return NextResponse.json({ error: "Could not store webhook event" }, { status: 500 });

  const { data: settings } = await supabase
    .from("socialpilot_automation_settings")
    .select("instagram_comment_replies_enabled")
    .eq("id", true)
    .maybeSingle();

  if (settings?.instagram_comment_replies_enabled !== true ||
      process.env.META_AUTO_REPLY_ENABLED !== "true" ||
      !process.env.META_ACCESS_TOKEN) {
    return NextResponse.json({
      received: true, stored: rows.length, automation: "capture_only",
    });
  }

  const outcomes = await Promise.all(rows.map((row) => processComment(supabase, row)));
  const counts = outcomes.reduce<Record<string, number>>((acc, outcome) => {
    acc[outcome] = (acc[outcome] ?? 0) + 1;
    return acc;
  }, {});
  const batchHash = createHash("sha256").update(rawBody).digest("hex").slice(0, 12);
  return NextResponse.json({ received: true, stored: rows.length, batch: batchHash, outcomes: counts });
}
