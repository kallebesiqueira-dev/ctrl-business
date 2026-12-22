import { afterEach, describe, expect, it } from "vitest";
import {
  getAiProvider,
  resetAiProviderCache,
  resolveGroqModel,
  selectAiProviderKind,
} from "@/server/ai/provider";

const ENV_KEYS = ["AI_PROVIDER", "GROQ_API_KEY", "GROQ_MODEL", "ANTHROPIC_API_KEY"] as const;
const ORIGINAL = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

function setEnv(values: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>>) {
  for (const key of ENV_KEYS) {
    const value = values[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetAiProviderCache();
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = ORIGINAL[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetAiProviderCache();
});

describe("AI provider selection", () => {
  it("uses Groq when AI_PROVIDER=groq and the Groq key is set", () => {
    setEnv({ AI_PROVIDER: "groq", GROQ_API_KEY: "gsk_test", ANTHROPIC_API_KEY: "sk-ant" });
    expect(selectAiProviderKind()).toBe("groq");
    expect(getAiProvider()?.name).toBe("groq");
  });

  it("uses Anthropic when AI_PROVIDER=anthropic even if a Groq key exists", () => {
    setEnv({ AI_PROVIDER: "anthropic", GROQ_API_KEY: "gsk_test", ANTHROPIC_API_KEY: "sk-ant" });
    expect(selectAiProviderKind()).toBe("anthropic");
    expect(getAiProvider()?.name).toBe("anthropic");
  });

  it("auto-selects Groq when GROQ_API_KEY is set", () => {
    setEnv({ AI_PROVIDER: "auto", GROQ_API_KEY: "gsk_test", ANTHROPIC_API_KEY: "sk-ant" });
    expect(selectAiProviderKind()).toBe("groq");
  });

  it("auto-selects Groq when AI_PROVIDER is unset and GROQ_API_KEY is set", () => {
    setEnv({ GROQ_API_KEY: "gsk_test", ANTHROPIC_API_KEY: "sk-ant" });
    expect(selectAiProviderKind()).toBe("groq");
  });

  it("auto-falls back to Anthropic when only the Anthropic key is set", () => {
    setEnv({ ANTHROPIC_API_KEY: "sk-ant" });
    expect(selectAiProviderKind()).toBe("anthropic");
    expect(getAiProvider()?.name).toBe("anthropic");
  });

  it("returns null when no provider key is configured", () => {
    setEnv({});
    expect(selectAiProviderKind()).toBeNull();
    expect(getAiProvider()).toBeNull();
  });

  it("does not fall back to Anthropic when Groq was requested without a key", () => {
    setEnv({ AI_PROVIDER: "groq", ANTHROPIC_API_KEY: "sk-ant" });
    expect(selectAiProviderKind()).toBeNull();
    expect(getAiProvider()).toBeNull();
  });
});

describe("Claude to Groq model mapping", () => {
  it("maps Claude model ids to the default Groq model", () => {
    setEnv({});
    expect(resolveGroqModel("claude-haiku-4-5-20251001")).toBe("llama-3.3-70b-versatile");
  });

  it("maps Claude model ids to GROQ_MODEL when set", () => {
    setEnv({ GROQ_MODEL: "llama-3.1-8b-instant" });
    expect(resolveGroqModel("claude-sonnet-4-5")).toBe("llama-3.1-8b-instant");
  });

  it("keeps a non-Claude model id", () => {
    setEnv({ GROQ_MODEL: "llama-3.3-70b-versatile" });
    expect(resolveGroqModel("openai/gpt-oss-20b")).toBe("openai/gpt-oss-20b");
  });
});
