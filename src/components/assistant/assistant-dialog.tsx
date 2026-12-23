"use client";

import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  type SetStateAction,
} from "react";
import {
  MAX_CHAT_MESSAGES,
  MAX_USER_MESSAGE_LENGTH,
} from "@/lib/ai/chat-protocol";
import type { AiChatMessage } from "@/lib/ai/types";
import type { Locale } from "@/lib/i18n/locale-store";
import { useTranslations } from "@/lib/i18n/use-translations";
import type { PortfolioTheme } from "@/lib/theme/theme-store";
import { CompanionSprite } from "./companion-sprite";
import { readNdjsonChatStream } from "./ndjson-stream";
import { SafeMarkdown } from "./safe-markdown";

export interface DialogMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly sourceLocale: Locale;
  readonly createdAt: number;
  readonly translations?: Partial<Record<Locale, string>>;
}

function getDisplayContent(msg: DialogMessage, activeLocale: Locale): string {
  if (msg.sourceLocale === activeLocale) {
    return msg.content;
  }
  return msg.translations?.[activeLocale] ?? msg.content;
}

interface AssistantDialogProps {
  open: boolean;
  onMinimize: () => void;
  onClose: () => void;
  theme: PortfolioTheme;
  motionDisabled: boolean;
  toastOffsetPx: number;
  triggerRef: RefObject<HTMLButtonElement | null>;
  messages: readonly DialogMessage[];
  setMessages: Dispatch<SetStateAction<readonly DialogMessage[]>>;
}

const SESSION_STORAGE_KEY = "hilmy_assistant_session_v1";
const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{16,64}$/;

function getOrCreateSessionId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && SESSION_ID_REGEX.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
    if (SESSION_ID_REGEX.test(generated)) {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, generated);
      return generated;
    }
    return null;
  } catch {
    return null;
  }
}

const AssistantPanelContent = memo(function AssistantPanelContent({
  open,
  onMinimize,
  onClose,
  theme,
  motionDisabled,
  toastOffsetPx,
  triggerRef,
  messages,
  setMessages,
}: AssistantDialogProps) {
  const { locale, t } = useTranslations();

  const [draft, setDraft] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [translateNonce, setTranslateNonce] = useState(0);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);
  const [srAnnouncement, setSrAnnouncement] = useState("");

  const panelRef = useRef<HTMLElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const translationAbortRef = useRef<AbortController | null>(null);
  const translationSeqRef = useRef(0);
  const streamTokenRef = useRef(0);
  const activeStreamLocaleRef = useRef<Locale>(locale);
  const activeAssistantIdRef = useRef<string | null>(null);
  const activePayloadMessagesRef = useRef<readonly AiChatMessage[] | null>(null);
  const activePromptRef = useRef<string | null>(null);
  const isNearBottomRef = useRef(true);
  const requestInFlightRef = useRef(false);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    listEndRef.current?.scrollIntoView({ behavior });
    isNearBottomRef.current = true;
    setShowJumpToLatest(false);
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 72;
    isNearBottomRef.current = nearBottom;
    setShowJumpToLatest(!nearBottom && messages.length > 0);
  }, [messages.length]);

  useEffect(() => {
    if (open && isNearBottomRef.current) {
      scrollToBottom("auto");
    }
  }, [open, messages, isThinking, scrollToBottom]);

  // Focus composer reasonably when panel opens (without modal focus trap)
  useEffect(() => {
    if (!open) return;
    const raf = window.requestAnimationFrame(() => {
      textareaRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open]);

  // Close panel when clicking/tapping outside the panel and NPC trigger
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;

      if (panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;

      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      onClose();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, onClose, triggerRef]);

  // Abort active stream and pending translation only when panel component unmounts
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      translationAbortRef.current?.abort();
      translationAbortRef.current = null;
      requestInFlightRef.current = false;
    };
  }, []);

  const handleStop = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  }, []);

  const handleMinimizeClick = useCallback(() => {
    onMinimize();
    triggerRef.current?.focus({ preventScroll: true });
  }, [onMinimize, triggerRef]);

  const handleCloseClick = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    onClose();
    triggerRef.current?.focus({ preventScroll: true });
  }, [onClose, triggerRef]);

  const handlePanelKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        handleMinimizeClick();
      }
    },
    [handleMinimizeClick],
  );

  const executeAssistantStream = useCallback(
    async (args: {
      assistantId: string;
      promptText: string;
      payloadMessages: readonly AiChatMessage[];
      targetLocale: Locale;
      restoreDraftOnFailure: boolean;
    }) => {
      const {
        assistantId,
        promptText,
        payloadMessages,
        targetLocale,
        restoreDraftOnFailure,
      } = args;

      const myStreamToken = ++streamTokenRef.current;
      requestInFlightRef.current = true;
      activeStreamLocaleRef.current = targetLocale;
      activeAssistantIdRef.current = assistantId;
      activePayloadMessagesRef.current = payloadMessages;
      activePromptRef.current = promptText;

      setErrorMsg(null);
      setLastFailedPrompt(null);
      setIsStreaming(true);
      setIsThinking(true);
      setSrAnnouncement(t.assistant.thinkingLabel);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      const sessionId = getOrCreateSessionId();
      if (sessionId) {
        headers["x-assistant-session"] = sessionId;
      }

      const rollbackEmptyAssistant = () => {
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantId && m.content.length === 0)),
        );
      };

      try {
        const response = await fetch("/api/assistant/chat", {
          method: "POST",
          headers,
          body: JSON.stringify({
            locale: targetLocale,
            messages: payloadMessages,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          if (streamTokenRef.current !== myStreamToken) return;
          rollbackEmptyAssistant();
          if (response.status === 499) {
            return;
          }

          let mappedError = t.assistant.errorServer;
          if (response.status === 400) {
            mappedError = t.assistant.errorBadRequest;
          } else if (response.status === 429) {
            const retryHeader = response.headers.get("Retry-After");
            const retrySec = retryHeader ? Number(retryHeader) : undefined;
            mappedError = t.assistant.errorRateLimit(
              retrySec && Number.isFinite(retrySec) ? retrySec : undefined,
            );
          } else if (response.status === 503) {
            mappedError = t.assistant.errorUnavailable;
          } else if (response.status === 504) {
            mappedError = t.assistant.errorTimeout;
          }

          setErrorMsg(mappedError);
          setLastFailedPrompt(promptText);
          if (restoreDraftOnFailure) setDraft(promptText);
          setSrAnnouncement(mappedError);
          return;
        }

        if (!response.body) {
          if (streamTokenRef.current !== myStreamToken) return;
          rollbackEmptyAssistant();
          setErrorMsg(t.assistant.errorEmptyStream);
          setLastFailedPrompt(promptText);
          if (restoreDraftOnFailure) setDraft(promptText);
          setSrAnnouncement(t.assistant.errorEmptyStream);
          return;
        }

        let accumulated = "";
        let receivedDone = false;
        let receivedStreamError: string | null = null;

        for await (const event of readNdjsonChatStream(
          response.body,
          controller.signal,
        )) {
          if (controller.signal.aborted || streamTokenRef.current !== myStreamToken) {
            break;
          }

          if (event.type === "delta") {
            if (accumulated.length === 0) {
              setIsThinking(false);
            }
            accumulated += event.delta;
            const snapshot = accumulated;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: snapshot, sourceLocale: targetLocale }
                  : m,
              ),
            );
          } else if (event.type === "done") {
            receivedDone = true;
            break;
          } else if (event.type === "error") {
            if (event.code === "TIMEOUT") {
              receivedStreamError = t.assistant.errorTimeout;
            } else if (event.code === "TRUNCATED") {
              receivedStreamError = t.assistant.errorTruncated;
            } else {
              receivedStreamError = t.assistant.errorInterrupted;
            }
            break;
          }
        }

        if (streamTokenRef.current !== myStreamToken) {
          return;
        }

        if (controller.signal.aborted) {
          if (accumulated.length === 0) {
            rollbackEmptyAssistant();
          }
          return;
        }

        if (receivedStreamError) {
          if (accumulated.length === 0) {
            rollbackEmptyAssistant();
          }
          setErrorMsg(receivedStreamError);
          setLastFailedPrompt(promptText);
          setSrAnnouncement(receivedStreamError);
          return;
        }

        if (!receivedDone) {
          if (accumulated.length === 0) {
            rollbackEmptyAssistant();
          }
          setErrorMsg(t.assistant.errorInterrupted);
          setLastFailedPrompt(promptText);
          setSrAnnouncement(t.assistant.errorInterrupted);
          return;
        }

        if (accumulated.trim().length === 0) {
          rollbackEmptyAssistant();
          setErrorMsg(t.assistant.errorEmptyStream);
          setLastFailedPrompt(promptText);
          setSrAnnouncement(t.assistant.errorEmptyStream);
          return;
        }

        setSrAnnouncement(t.assistant.completedAnnouncement);
      } catch (err) {
        if (streamTokenRef.current !== myStreamToken) {
          return;
        }
        if (
          controller.signal.aborted ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          rollbackEmptyAssistant();
          return;
        }
        rollbackEmptyAssistant();
        setErrorMsg(t.assistant.errorNetwork);
        setLastFailedPrompt(promptText);
        if (restoreDraftOnFailure) setDraft(promptText);
        setSrAnnouncement(t.assistant.errorNetwork);
      } finally {
        if (streamTokenRef.current === myStreamToken) {
          requestInFlightRef.current = false;
          abortControllerRef.current = null;
          activeAssistantIdRef.current = null;
          activePayloadMessagesRef.current = null;
          activePromptRef.current = null;
          setIsStreaming(false);
          setIsThinking(false);
        }
      }
    },
    [setMessages, t],
  );

  const sendPrompt = useCallback(
    async (rawText: string, clearDraftOnStart: boolean) => {
      const trimmed = rawText.trim();
      if (!trimmed || trimmed.length > MAX_USER_MESSAGE_LENGTH) return;
      if (requestInFlightRef.current) return;

      if (clearDraftOnStart) {
        setDraft("");
      }

      const now = Date.now();
      const userId = `user-${now}`;
      const assistantId = `npc-${now}`;

      const priorCompleted: AiChatMessage[] = messages
        .filter((m) => m.content.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.content }));

      const payloadMessages: AiChatMessage[] = [
        ...priorCompleted,
        { role: "user" as const, content: trimmed },
      ].slice(-MAX_CHAT_MESSAGES);

      setMessages((prev) => [
        ...prev,
        {
          id: userId,
          role: "user",
          content: trimmed,
          sourceLocale: locale,
          createdAt: now,
        },
        {
          id: assistantId,
          role: "assistant",
          content: "",
          sourceLocale: locale,
          createdAt: now,
        },
      ]);
      isNearBottomRef.current = true;

      await executeAssistantStream({
        assistantId,
        promptText: trimmed,
        payloadMessages,
        targetLocale: locale,
        restoreDraftOnFailure: clearDraftOnStart,
      });
    },
    [executeAssistantStream, locale, messages, setMessages],
  );

  // If portfolio language switches during an active AI stream, restart the
  // in-flight assistant reply in the new locale without duplicating user turns.
  useEffect(() => {
    if (!requestInFlightRef.current) return;
    if (activeStreamLocaleRef.current === locale) return;

    const assistantId = activeAssistantIdRef.current;
    const payloadMessages = activePayloadMessagesRef.current;
    const promptText = activePromptRef.current;
    if (!assistantId || !payloadMessages || !promptText) return;

    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === assistantId
          ? { ...m, content: "", sourceLocale: locale, translations: undefined }
          : m,
      ),
    );

    void executeAssistantStream({
      assistantId,
      promptText,
      payloadMessages,
      targetLocale: locale,
      restoreDraftOnFailure: false,
    });
  }, [executeAssistantStream, locale, setMessages]);

  // Batch-translate canonical messages whose sourceLocale !== active locale
  // (using in-memory translation cache so returning to original language is instant).
  useEffect(() => {
    if (isStreaming) return;

    const itemsToTranslate = messages.filter(
      (m) =>
        m.content.trim().length > 0 &&
        m.sourceLocale !== locale &&
        !m.translations?.[locale],
    );

    if (itemsToTranslate.length === 0) {
      translationAbortRef.current?.abort();
      translationAbortRef.current = null;
      setIsTranslating(false);
      setTranslationError(null);
      return;
    }

    translationAbortRef.current?.abort();
    const controller = new AbortController();
    translationAbortRef.current = controller;
    const seq = ++translationSeqRef.current;

    setIsTranslating(true);
    setTranslationError(null);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const sessionId = getOrCreateSessionId();
    if (sessionId) {
      headers["x-assistant-session"] = sessionId;
    }

    void fetch("/api/assistant/translate", {
      method: "POST",
      headers,
      body: JSON.stringify({
        targetLocale: locale,
        items: itemsToTranslate.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
        })),
      }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as {
          items?: readonly { id: string; content: string }[];
        };
      })
      .then((data) => {
        if (seq !== translationSeqRef.current || controller.signal.aborted) {
          return;
        }
        const translatedMap = new Map<string, string>();
        for (const item of data.items ?? []) {
          if (item.id && typeof item.content === "string" && item.content.trim()) {
            translatedMap.set(item.id, item.content.trim());
          }
        }
        setMessages((prev) =>
          prev.map((m) => {
            const nextText = translatedMap.get(m.id);
            if (!nextText) return m;
            return {
              ...m,
              translations: {
                ...m.translations,
                [locale]: nextText,
              },
            };
          }),
        );
        setIsTranslating(false);
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          seq !== translationSeqRef.current ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        setIsTranslating(false);
        setTranslationError(t.assistant.translationError);
      });

    return () => {
      controller.abort();
    };
  }, [isStreaming, locale, messages, setMessages, t.assistant.translationError, translateNonce]);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendPrompt(draft, true);
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendPrompt(draft, true);
    }
  }

  const showSuggestedPrompts = messages.length === 0 && !isStreaming;
  const aiStatusText = isThinking
    ? t.assistant.statusThinking
    : isStreaming
      ? t.assistant.statusStreaming
      : t.assistant.statusReady;

  return (
    <section
      ref={panelRef}
      id="assistant-chat-panel"
      role="region"
      aria-labelledby="assistant-dialog-title"
      hidden={!open}
      onKeyDown={handlePanelKeyDown}
      style={
        toastOffsetPx > 0
          ? {
              transform: `translate3d(0, -${toastOffsetPx}px, 0)`,
              maxHeight: `calc(100dvh - 6.5rem - ${toastOffsetPx}px - env(safe-area-inset-bottom))`,
            }
          : undefined
      }
      className={`fixed left-3 right-3 bottom-22 sm:left-8 sm:right-auto sm:bottom-24 sm:w-110 sm:max-w-[calc(100vw-3rem)] z-45 flex h-[min(65dvh,32rem)] max-h-[calc(100dvh-6.5rem-env(safe-area-inset-bottom))] flex-col overflow-hidden rounded border-2 border-turquoise bg-deep-blue text-warm-cream rpg-shadow-lg ${
        motionDisabled ? "" : "transition-transform duration-150"
      }`}
    >
      {/* NPC Companion Header */}
      <header className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b-2 border-outline-variant bg-midnight-navy">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border-2 border-turquoise bg-deep-blue p-0.5">
            <CompanionSprite theme={theme} className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2
                id="assistant-dialog-title"
                className="font-display text-headline-md text-pixel-yellow leading-tight truncate"
              >
                {t.assistant.dialogTitle}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-xs border border-meadow-green/60 bg-deep-blue px-1.5 py-0.5 font-label text-[10px] text-meadow-green shrink-0">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${
                    isStreaming ? "bg-pixel-yellow" : "bg-meadow-green"
                  }`}
                />
                {aiStatusText}
              </span>
            </div>
            <p className="font-label text-[11px] text-on-surface-variant truncate">
              {t.assistant.dialogSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleMinimizeClick}
            aria-label={t.assistant.minimizeAria}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm bg-deep-blue text-warm-cream border border-outline-variant hover:border-turquoise transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
          >
            —
          </button>
          <button
            type="button"
            onClick={handleCloseClick}
            aria-label={t.assistant.closeAria}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm bg-deep-blue text-warm-cream border border-outline-variant hover:border-pixel-yellow transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
          >
            ✕
          </button>
        </div>
      </header>

      {/* Non-spammy polite status announcement for screen readers */}
      <div className="sr-only" aria-live="polite" role="status">
        {srAnnouncement}
      </div>

      {/* Session-Only Conversation Area */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          role="log"
          className="h-full overflow-y-auto px-3.5 py-3 flex flex-col gap-2.5"
        >
          {/* Initial NPC Greeting */}
          <div className="self-start max-w-[92%] rounded-sm border-2 border-turquoise/75 bg-midnight-navy px-3 py-2 rpg-shadow">
            <span className="block font-label text-[10px] font-semibold text-turquoise mb-0.5">
              {t.assistant.npcLabel}
            </span>
            <p className="font-body text-body-sm text-warm-cream leading-relaxed text-pretty">
              {t.assistant.initialGreeting}
            </p>
          </div>

          {/* Suggested Prompts on initial empty conversation */}
          {showSuggestedPrompts && (
            <div className="flex flex-col gap-1.5 pt-0.5">
              <span className="font-label text-[10px] font-semibold tracking-wider text-pixel-yellow">
                {t.assistant.suggestedHeading}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {t.assistant.suggestedPrompts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void sendPrompt(item.prompt, false)}
                    className="min-h-11 rounded-sm border border-outline-variant bg-midnight-navy/85 px-2.5 py-1.5 text-left hover:border-turquoise hover:bg-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
                  >
                    <span className="block font-label text-[10px] text-sky-blue">
                      {item.category}
                    </span>
                    <span className="block font-body text-xs text-warm-cream leading-snug">
                      {item.prompt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const isEmptyPlaceholder = !isUser && msg.content.length === 0;
            if (isEmptyPlaceholder) return null;
            const visibleContent = getDisplayContent(msg, locale);

            return (
              <div
                key={msg.id}
                className={`max-w-[92%] rounded-sm border-2 px-3 py-2 rpg-shadow ${
                  isUser
                    ? "self-end border-pixel-yellow bg-dark-indigo text-warm-cream"
                    : "self-start border-turquoise/75 bg-midnight-navy text-warm-cream"
                }`}
              >
                <span
                  className={`block font-label text-[10px] font-semibold mb-0.5 ${
                    isUser ? "text-pixel-yellow" : "text-turquoise"
                  }`}
                >
                  {isUser ? t.assistant.userLabel : t.assistant.npcLabel}
                </span>
                {isUser ? (
                  <p className="font-body text-body-sm leading-relaxed whitespace-pre-wrap wrap-break-word">
                    {visibleContent}
                  </p>
                ) : (
                  <SafeMarkdown content={visibleContent} />
                )}
              </div>
            );
          })}

          {isTranslating && (
            <div className="self-start rounded-sm border border-turquoise/50 bg-midnight-navy/85 px-2.5 py-1.5">
              <span className="font-label text-[11px] text-turquoise">
                {t.assistant.translatingNotice}
              </span>
            </div>
          )}

          {translationError && (
            <div
              role="status"
              className="self-start max-w-[94%] rounded-sm border border-sunset-orange bg-midnight-navy px-3 py-2 flex flex-col gap-1.5"
            >
              <p className="font-body text-xs text-warm-cream leading-snug">
                {translationError}
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => setTranslateNonce((n) => n + 1)}
                  className="inline-flex min-h-8 items-center rounded-xs border border-pixel-yellow bg-deep-blue px-2 py-0.5 font-label text-[11px] text-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
                >
                  {t.assistant.retryTranslateLabel}
                </button>
              </div>
            </div>
          )}

          {isThinking && (
            <div className="self-start max-w-[92%] rounded-sm border-2 border-turquoise/60 bg-midnight-navy/90 px-3 py-2 rpg-shadow">
              <span className="font-label text-label-sm text-turquoise">
                {t.assistant.thinkingLabel}
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="self-start max-w-[94%] rounded-sm border-2 border-coral-red bg-midnight-navy px-3 py-2 rpg-shadow flex flex-col gap-2"
            >
              <p className="font-body text-body-sm text-warm-cream leading-snug">
                {errorMsg}
              </p>
              {lastFailedPrompt && !isStreaming && (
                <div>
                  <button
                    type="button"
                    onClick={() => void sendPrompt(lastFailedPrompt, false)}
                    className="inline-flex min-h-9 items-center rounded-xs border border-pixel-yellow bg-deep-blue px-2.5 py-1 font-label text-label-sm text-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
                  >
                    {t.assistant.retryLabel}
                  </button>
                </div>
              )}
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {showJumpToLatest && (
          <button
            type="button"
            onClick={() => scrollToBottom(motionDisabled ? "auto" : "smooth")}
            className="absolute bottom-2.5 right-3 z-10 inline-flex min-h-9 items-center rounded-sm border-2 border-turquoise bg-midnight-navy/95 px-2.5 py-1 font-label text-label-sm text-turquoise rpg-shadow hover:border-pixel-yellow hover:text-pixel-yellow transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
          >
            {t.assistant.jumpToLatest}
          </button>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t-2 border-outline-variant bg-midnight-navy px-3.5 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex flex-col gap-1.5"
      >
        <div className="flex items-end gap-2">
          <label htmlFor="assistant-chat-input" className="sr-only">
            {t.assistant.inputLabel}
          </label>
          <textarea
            ref={textareaRef}
            id="assistant-chat-input"
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleTextareaKeyDown}
            maxLength={MAX_USER_MESSAGE_LENGTH}
            disabled={isStreaming}
            placeholder={t.assistant.inputPlaceholder}
            className="min-h-11 max-h-24 flex-1 resize-none rounded-sm border-2 border-outline-variant bg-deep-blue px-3 py-2.5 font-body text-body-sm text-warm-cream placeholder:text-on-surface-variant/70 disabled:opacity-60 focus-visible:outline-none focus-visible:border-turquoise"
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm border-2 border-warm-cream bg-coral-red px-3.5 font-label text-label-md font-semibold text-midnight-navy rpg-shadow rpg-btn-press hover:bg-sunset-orange transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
            >
              {t.assistant.stopLabel}
            </button>
          ) : (
            <button
              type="submit"
              disabled={draft.trim().length === 0}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm border-2 border-warm-cream bg-pixel-yellow px-3.5 font-label text-label-md font-semibold text-midnight-navy rpg-shadow rpg-btn-press hover:bg-sunset-orange disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
            >
              {t.assistant.sendLabel}
            </button>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[10px] text-on-surface-variant truncate">
            {t.assistant.sessionNotice}
          </span>
          <span className="font-label text-[10px] text-on-surface-variant tabular-nums shrink-0">
            {draft.length}/{MAX_USER_MESSAGE_LENGTH}
          </span>
        </div>
      </form>
    </section>
  );
});

/**
 * Lazy-mounted floating chat panel wrapper (no backdrop, no scroll lock,
 * preserves in-flight streaming and history across minimize/reopen).
 */
export const AssistantDialog = memo(function AssistantDialog(
  props: AssistantDialogProps,
) {
  const [hasOpened, setHasOpened] = useState(false);

  if (props.open && !hasOpened) {
    setHasOpened(true);
  }

  if (!hasOpened) {
    return null;
  }

  return <AssistantPanelContent {...props} />;
});
