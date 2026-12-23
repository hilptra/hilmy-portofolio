import type { AiChatRequest, AiStreamChunk } from "./types";

export interface AiChatProvider {
  readonly name: string;
  streamChat(
    request: AiChatRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AiStreamChunk>;
}
