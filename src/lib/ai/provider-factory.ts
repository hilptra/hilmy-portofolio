import type { AiChatProvider } from "./provider";
import { GeminiChatProvider } from "./providers/gemini";

export function createAiChatProvider(): AiChatProvider {
  return new GeminiChatProvider();
}
