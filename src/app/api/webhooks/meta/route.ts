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
  };
};

type InstagramEntry = {
  id?: string;
  time?: number;
  changes?: InstagramChange[];
};

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return null;

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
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
  if (!supabase) {
    return NextResponse.json(
      { error: "Webhook storage is not configured" },
      { status: 503 },
    );
  }

  const rows = (payload.entry ?? []).flatMap((entry) =>
    (entry.changes ?? [])
      .filter((change) => change.field === "comments" && change.value?.id)
      .filter((change) => {
        // Do not process comments written by the connected Instagram account.
        const authorId = change.value?.from?.id;
        return !authorId || authorId !== entry.id;
      })
      .map((change) => {
        const value = change.value!;
        const commentId = value.id!;
        return {
          event_key: `instagram-comment:${commentId}`,
          platform: "instagram",
          event_type: "comments",
          account_id: entry.id ?? null,
          comment_id: commentId,
          media_id: value.media?.id ?? null,
          comment_text: value.text ?? null,
          commenter_id: value.from?.id ?? null,
          commenter_username: value.from?.username ?? null,
          parent_comment_id: value.parent_id ?? null,
          media_product_type: value.media?.media_product_type ?? null,
          event_timestamp: entry.time
            ? new Date(entry.time * 1000).toISOString()
            : null,
          payload: { field: change.field, value },
        };
      }),
  );

  if (rows.length === 0) {
    return NextResponse.json({ received: true, stored: 0 });
  }

  const { error } = await supabase
    .from("meta_webhook_events")
    .upsert(rows, { onConflict: "event_key", ignoreDuplicates: true });

  if (error) {
    // Keep response generic; never expose database details or credentials to Meta.
    return NextResponse.json({ error: "Could not store webhook event" }, { status: 500 });
  }

  // This stage durably captures incoming comments. Replies stay disabled until
  // verified post knowledge, deduplication, and reply-safety checks are connected.
  const batchHash = createHash("sha256").update(rawBody).digest("hex").slice(0, 12);
  return NextResponse.json({
    received: true,
    stored: rows.length,
    batch: batchHash,
    automation: "capture_only",
  });
}
