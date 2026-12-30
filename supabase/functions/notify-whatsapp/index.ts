// Optional Supabase Edge Function: sends an admin WhatsApp notification.
// Configure secrets with `supabase secrets set` before deploying.
// This function uses service-role credentials only on the server side.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const { booking_id } = await req.json();
    if (!booking_id) return Response.json({ error: "booking_id is required" }, { status: 400 });
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const token = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
    const phoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
    const adminNumber = Deno.env.get("ADMIN_WHATSAPP_NUMBER");
    if (!token || !phoneId || !adminNumber) return Response.json({ error: "WhatsApp secrets are not configured" }, { status: 500 });
    const supabase = createClient(url, serviceKey);
    const { data: b, error } = await supabase.from("bookings").select("*").eq("id", booking_id).single();
    if (error || !b) return Response.json({ error: "Booking not found" }, { status: 404 });
    const message = [
      "New DJ booking request — BROTHERS DJ AND EVENT'S",
      `Name: ${b.customer_name}`,
      `Phone: ${b.phone}`,
      `Event: ${b.event_type}`,
      `Date: ${b.event_date}`,
      `Location: ${b.location}`,
      `Details: ${b.message || "None"}`,
      `Booking ID: ${b.id}`
    ].join("\n");
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: adminNumber,
        type: "text",
        text: { preview_url: false, body: message }
      })
    });
    const result = await response.json();
    if (!response.ok) return Response.json({ error: "WhatsApp API request failed", details: result }, { status: 502 });
    return Response.json({ success: true, result });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
});