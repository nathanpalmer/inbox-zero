import { Provider } from "@/utils/llms/config";

type ProviderLike = {
  provider: string;
};

export function isOllamaProvider(provider: string) {
  return provider === Provider.OLLAMA;
}

export function appendOllamaOnlySystemGuidance<
  OPTIONS extends { instructions?: unknown },
>(
  options: OPTIONS,
  modelOptions: ProviderLike,
  guidance: readonly string[],
): OPTIONS {
  if (!isOllamaProvider(modelOptions.provider)) return options;

  return {
    ...options,
    instructions: appendSystemGuidance(options.instructions, guidance),
  };
}

function appendSystemGuidance(
  system: unknown,
  guidance: readonly string[],
): string {
  const currentSystem = typeof system === "string" ? system.trimEnd() : "";
  const extraGuidance = guidance.join("\n");

  return currentSystem ? `${currentSystem}\n\n${extraGuidance}` : extraGuidance;
}

export const OLLAMA_STRUCTURED_OUTPUT_GUIDANCE = [
  "Return only valid JSON that matches the requested schema.",
  "The top-level JSON value must match the schema root exactly; do not return a nested item by itself.",
  "Do not include markdown, bullets, code fences, explanations, or any text outside the JSON.",
  "If a schema field asks for prose, put that prose inside the appropriate JSON string field.",
] as const;

export function isOpenAiCompatibleProvider(provider: string) {
  return provider === Provider.OPENAI_COMPATIBLE;
}

/**
 * DeepSeek (and other OpenAI-compatible providers) reject
 * `response_format: json_object` with 400 "Prompt must contain the word 'json'"
 * unless the prompt mentions JSON somewhere. Append explicit JSON guidance so
 * structured generation does not fail on prompts that never say the word.
 */
export function appendOpenAiCompatibleJsonGuidance<
  OPTIONS extends { instructions?: unknown },
>(options: OPTIONS, modelOptions: ProviderLike): OPTIONS {
  if (!isOpenAiCompatibleProvider(modelOptions.provider)) return options;

  return {
    ...options,
    instructions: appendSystemGuidance(
      options.instructions,
      OPENAI_COMPATIBLE_JSON_GUIDANCE,
    ),
  };
}

export const OPENAI_COMPATIBLE_JSON_GUIDANCE = [
  "Respond with a single JSON object only, matching the requested schema.",
  "Do not include markdown, code fences, or any text outside the JSON.",
] as const;
