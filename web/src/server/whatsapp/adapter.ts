/*
  WhatsApp Business Platform adapter (spec §12: official Cloud API only).
  Sending uses the Graph API:
    POST https://graph.facebook.com/v21.0/{PHONE_NUMBER_ID}/messages
  Required env: WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID.
*/

export class WhatsAppNotConfiguredError extends Error {
  constructor() {
    super("WHATSAPP_NOT_CONFIGURED");
  }
}

const GRAPH_BASE = "https://graph.facebook.com/v21.0";

export function whatsappConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
  );
}

export async function sendWhatsAppText(args: {
  to: string; // E.164 without +, per Cloud API
  body: string;
}): Promise<{ id: string }> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) throw new WhatsAppNotConfiguredError();

  const res = await fetch(`${GRAPH_BASE}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: args.to.replace(/[^0-9]/g, ""),
      type: "text",
      text: { body: args.body },
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`WhatsApp API error ${res.status}: ${detail.slice(0, 300)}`);
  }
  const data = (await res.json()) as { messages?: Array<{ id: string }> };
  return { id: data.messages?.[0]?.id ?? "" };
}
