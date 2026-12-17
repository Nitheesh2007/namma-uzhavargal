import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildHtmlEmail(recipientName: string, message: string): string {
  const safeName = escapeHtml(recipientName || "Farmer Friend");
  const safeBody = escapeHtml(message).replace(/\r?\n/g, "<br/>");
  return `<!doctype html>
<html lang="ta">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:24px;background:#f3f7ef;font-family:'Segoe UI',Arial,sans-serif;color:#143928;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dde8d8;border-radius:16px;overflow:hidden;">
    <div style="background:#15422b;padding:20px 24px;color:#ffffff;">
      <div style="font-size:20px;font-weight:800;">நம்ம உழவர்கள் | NAMMA UZHAVARGAL</div>
      <div style="font-size:12px;color:#f2d084;margin-top:4px;">ஒற்றுமை • உரிமை • முன்னேற்றம்</div>
    </div>
    <div style="padding:24px;line-height:1.7;font-size:15px;color:#1d3b2b;">
      <p style="margin:0 0 14px;font-weight:700;">அன்புள்ள ${safeName},</p>
      <div style="margin:0 0 20px;">${safeBody}</div>
      <div style="padding:14px 16px;background:#f5faf2;border-left:4px solid #1c613b;border-radius:8px;font-size:13px;color:#355643;">
        <div><strong>Website:</strong> <a href="https://namma-uzhavargal26.vercel.app/" style="color:#1c613b;">https://namma-uzhavargal26.vercel.app/</a></div>
        <div style="margin-top:4px;"><strong>Coordinator:</strong> நித்தீஷ் யுவராஜ் (Nitheesh Yuvaraj) · 9344828072 · @namma_uzhavargal</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return jsonResponse({ ok: false, error: "Supabase environment is incomplete." }, 500);
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse({ ok: false, error: "Missing authorization token." }, 401);
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData?.user) {
    return jsonResponse({ ok: false, error: "Invalid or expired session." }, 401);
  }
  if (userData.user.app_metadata?.role !== "admin") {
    return jsonResponse({ ok: false, error: "Admin role required." }, 403);
  }

  let payload: { subject?: string; message?: string; district?: string };
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const subject = String(payload?.subject ?? "").trim();
  const message = String(payload?.message ?? "").trim();
  const district = String(payload?.district ?? "all").trim() || "all";

  if (subject.length < 2 || subject.length > 160) {
    return jsonResponse({ ok: false, error: "Subject must be 2 to 160 characters." }, 400);
  }
  if (message.length < 2 || message.length > 10000) {
    return jsonResponse({ ok: false, error: "Message must be 2 to 10,000 characters." }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  let query = adminClient
    .from("farmer_registrations")
    .select("full_name, email, district")
    .not("email", "is", null);

  if (district !== "all") {
    query = query.eq("district", district);
  }

  const { data: rows, error: dbErr } = await query;
  if (dbErr) {
    return jsonResponse({ ok: false, error: dbErr.message }, 500);
  }

  const deduped = new Map<string, { full_name: string; email: string }>();
  for (const row of rows ?? []) {
    const cleanEmail = String(row.email ?? "").trim().toLowerCase();
    if (cleanEmail && EMAIL_REGEX.test(cleanEmail) && !deduped.has(cleanEmail)) {
      deduped.set(cleanEmail, { full_name: String(row.full_name ?? "Member"), email: cleanEmail });
    }
  }

  const recipients = Array.from(deduped.values());
  if (recipients.length === 0) {
    return jsonResponse({
      ok: false,
      code: "NO_RECIPIENTS",
      recipientCount: 0,
      error: "No registered members with valid email addresses matched.",
    });
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY") ?? "";
  if (!resendApiKey) {
    return jsonResponse({
      ok: false,
      code: "MAILER_NOT_CONFIGURED",
      recipientCount: recipients.length,
      error: "RESEND_API_KEY is not configured in Supabase Edge Function secrets yet.",
    });
  }

  const fromEmail =
    Deno.env.get("MAIL_FROM_EMAIL") || "நம்ம உழவர்கள் | Namma Uzhavargal <onboarding@resend.dev>";

  let sentCount = 0;
  let failedCount = 0;
  const batchErrors: string[] = [];

  for (let i = 0; i < recipients.length; i += 100) {
    const chunk = recipients.slice(i, i + 100);
    const batchPayload = chunk.map((r) => ({
      from: fromEmail,
      to: [r.email],
      subject,
      text: `Dear ${r.full_name},\n\n${message}\n\n---\nநம்ம உழவர்கள் | NAMMA UZHAVARGAL\nhttps://namma-uzhavargal26.vercel.app/\nContact: Nitheesh Yuvaraj (9344828072)`,
      html: buildHtmlEmail(r.full_name, message),
    }));

    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(batchPayload),
    });

    if (res.ok) {
      sentCount += chunk.length;
    } else {
      failedCount += chunk.length;
      const errBody = await res.text().catch(() => "");
      batchErrors.push(`HTTP ${res.status}: ${errBody.slice(0, 180)}`);
    }
  }

  const status = failedCount === 0 ? "sent" : sentCount > 0 ? "partial" : "failed";
  await adminClient.from("email_broadcasts").insert({
    subject,
    message,
    target_district: district,
    recipient_count: recipients.length,
    sent_count: sentCount,
    failed_count: failedCount,
    delivery_method: "resend",
    status,
    error_summary: batchErrors.length ? batchErrors.join(" | ").slice(0, 400) : null,
    created_by: userData.user.id,
  });

  if (sentCount === 0) {
    return jsonResponse({
      ok: false,
      code: "PROVIDER_ERROR",
      recipientCount: recipients.length,
      sentCount,
      failedCount,
      error: batchErrors[0] || "Failed to send emails through email provider.",
    });
  }

  return jsonResponse({
    ok: true,
    recipientCount: recipients.length,
    sentCount,
    failedCount,
    status,
  });
});
