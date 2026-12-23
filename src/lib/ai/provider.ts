import type {
  AiChatRequest,
  AiStreamChunk,
  AiTranslatedItem,
  AiTranslationRequest,
} from "./types";

export interface AiChatProvider {
  readonly name: string;
  streamChat(
    request: AiChatRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AiStreamChunk>;
  translateMessages(
    request: AiTranslationRequest,
    signal?: AbortSignal,
  ): Promise<readonly AiTranslatedItem[]>;
}
