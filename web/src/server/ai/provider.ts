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

class AnthropicProvider implements AiProvider {
  readonly name = "anthropic";
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async complete({
    system,
    prompt,
    model = "claude-haiku-4-5-20251001",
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

let _provider: AiProvider | null | undefined;

export function getAiProvider(): AiProvider | null {
  if (_provider !== undefined) return _provider;
  const key = process.env.ANTHROPIC_API_KEY;
  _provider = key ? new AnthropicProvider(key) : null;
  return _provider;
}

/** Extracts the first JSON object from a model reply (tolerates fences). */
export function extractJson<T>(text: string): T {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON found in AI response");
  return JSON.parse(match[0]) as T;
}
