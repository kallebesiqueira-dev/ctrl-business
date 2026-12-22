import Anthropic from "@anthropic-ai/sdk";

/*
  AI provider adapter (spec §22): agents depend on this interface only,
  so the underlying model/provider can change without rewriting them.
*/
export interface AiProvider {
  readonly name: string;
  /** Returns the raw text of the model's reply. */
  complete(args: {
    system: string;
    prompt: string;
    model?: string;
    maxTokens?: number;
  }): Promise<string>;
}

export class AiNotConfiguredError extends Error {
  constructor() {
    super("AI_NOT_CONFIGURED");
  }
}

const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";
const DEFAULT_ANTHROPIC_MODEL = "claude-haiku-4-5-20251001";

type AiProviderSetting = "groq" | "anthropic" | "auto";
export type AiProviderKind = "groq" | "anthropic";

function readProviderSetting(): AiProviderSetting {
  const raw = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (raw === "groq" || raw === "anthropic" || raw === "auto") return raw;
  return "auto";
}

/** Maps a stored or hardcoded Claude model id onto the active Groq model. */
export function resolveGroqModel(model?: string): string {
  const groqModel = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  if (!model || model.startsWith("claude-")) return groqModel;
  return model;
}

export function selectAiProviderKind(): AiProviderKind | null {
  const setting = readProviderSetting();
  const groqKey = Boolean(process.env.GROQ_API_KEY);
  const anthropicKey = Boolean(process.env.ANTHROPIC_API_KEY);

  switch (setting) {
    case "groq":
      return groqKey ? "groq" : null;
    case "anthropic":
      return anthropicKey ? "anthropic" : null;
    case "auto":
      if (groqKey) return "groq";
      if (anthropicKey) return "anthropic";
      return null;
    default: {
      const exhaustive: never = setting;
      return exhaustive;
    }
  }
}

class AnthropicProvider implements AiProvider {
  readonly name = "anthropic";
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async complete({
    system,
    prompt,
    model = DEFAULT_ANTHROPIC_MODEL,
    maxTokens = 1024,
  }: Parameters<AiProvider["complete"]>[0]): Promise<string> {
    const res = await this.client.messages.create({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: prompt }],
    });
    const block = res.content.find((b) => b.type === "text");
    return block?.type === "text" ? block.text : "";
  }
}

class GroqProvider implements AiProvider {
  readonly name = "groq";

  constructor(private apiKey: string) {}

  async complete({
    system,
    prompt,
    model,
    maxTokens = 1024,
  }: Parameters<AiProvider["complete"]>[0]): Promise<string> {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: resolveGroqModel(model),
        max_tokens: maxTokens,
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      const detail = (await res.text()).slice(0, 300);
      throw new Error(`GROQ_REQUEST_FAILED:${res.status}:${detail}`);
    }

    const payload = (await res.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    return payload.choices?.[0]?.message?.content?.trim() ?? "";
  }
}

let _provider: AiProvider | null | undefined;

export function resetAiProviderCache() {
  _provider = undefined;
}

export function getAiProvider(): AiProvider | null {
  if (_provider !== undefined) return _provider;
  const kind = selectAiProviderKind();
  if (kind === "groq" && process.env.GROQ_API_KEY) {
    _provider = new GroqProvider(process.env.GROQ_API_KEY);
  } else if (kind === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    _provider = new AnthropicProvider(process.env.ANTHROPIC_API_KEY);
  } else {
    _provider = null;
  }
  return _provider;
}

/** Extracts the first JSON object from a model reply (tolerates fences). */
export function extractJson<T>(text: string): T {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON found in AI response");
  return JSON.parse(match[0]) as T;
}
