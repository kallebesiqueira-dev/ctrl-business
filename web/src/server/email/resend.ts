import { Resend } from "resend";

/*
  Transactional email via Resend (spec §22). Official SDK, no simulation:
  without RESEND_API_KEY every send returns a typed NOT_CONFIGURED error.
*/

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("EMAIL_NOT_CONFIGURED");
  }
}

let _client: Resend | null | undefined;

function getClient(): Resend | null {
  if (_client !== undefined) return _client;
  const key = process.env.RESEND_API_KEY;
  _client = key ? new Resend(key) : null;
  return _client;
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(args: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  unsubscribeUrl?: string;
}): Promise<{ id: string }> {
  const client = getClient();
  const from = process.env.EMAIL_FROM;
  if (!client || !from) throw new EmailNotConfiguredError();

  const { data, error } = await client.emails.send({
    from,
    to: args.to,
    subject: args.subject,
    text: args.text,
    html: args.html,
    headers: args.unsubscribeUrl
      ? {
          "List-Unsubscribe": `<${args.unsubscribeUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        }
      : undefined,
  });
  if (error) throw new Error(`Resend error: ${error.message}`);
  return { id: data!.id };
}
