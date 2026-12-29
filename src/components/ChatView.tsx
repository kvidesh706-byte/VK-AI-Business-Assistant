import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import type { ChatMessage, WorkspaceSettings } from '../types';
import { CHAT_SUGGESTIONS } from '../data/sampleData';
import { sendChatMessage } from '../lib/api';
import { CopyButton } from './CopyButton';

interface ChatViewProps {
  messages: ChatMessage[];
  onChangeMessages: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  onResetChat: () => void;
  settings: WorkspaceSettings;
}

function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatView({
  messages,
  onChangeMessages,
  onResetChat,
  settings,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedHistory, setFailedHistory] = useState<ChatMessage[] | null>(null);
  const [failedUserText, setFailedUserText] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (settings.autoScrollChat) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, settings.autoScrollChat]);

  const requestReply = async (historyToSend: ChatMessage[], userText: string) => {
    setError(null);
    setFailedHistory(null);
    setFailedUserText('');
    setIsSending(true);

    try {
      const replyText = await sendChatMessage({
        messages: historyToSend.map((m) => ({ role: m.role, content: m.content })),
        businessName: settings.businessName,
        assistantTone: settings.defaultTone,
        language: settings.defaultLanguage,
      });

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: replyText,
        timestamp: getCurrentTimeLabel(),
      };
      onChangeMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setFailedHistory(historyToSend);
      setFailedUserText(userText);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const submitPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    setInput('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: getCurrentTimeLabel(),
    };

    const nextHistory = [...messages, userMsg];
    onChangeMessages(() => nextHistory);
    await requestReply(nextHistory, trimmed);
  };

  const handleRetry = () => {
    if (!failedHistory || isSending) return;
    void requestReply(failedHistory, failedUserText);
  };

  const handleEditFailed = () => {
    if (!failedHistory || !failedUserText || isSending) return;
    const failedMessageId = failedHistory[failedHistory.length - 1]?.id;
    onChangeMessages((prev) => prev.filter((msg) => msg.id !== failedMessageId));
    setInput(failedUserText);
    setError(null);
    setFailedHistory(null);
    setFailedUserText('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPrompt(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitPrompt(input);
    }
  };

  const isEmptySession = messages.length <= 1;

  return (
    <div className="flex flex-col h-[calc(100dvh-10rem)] min-h-[520px] max-h-[820px] bg-white border border-[#D6E2EF] rounded-xl overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-4 border-b border-[#E2EAF3] flex items-center justify-between gap-4 shrink-0 bg-[#FBFDFF]">
        <div className="min-w-0">
          <h2 className="font-display text-[17px] font-semibold text-[#0B1E3D]">
            AI Business Chat
          </h2>
          <p className="text-[13px] text-[#627D98] truncate">
            {settings.defaultTone} tone · {settings.defaultLanguage} · {settings.businessName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setFailedHistory(null);
            setFailedUserText('');
            onResetChat();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#D6E2EF] bg-white hover:bg-[#EAF1F8] text-[13px] font-medium text-[#102A43] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#486581]" aria-hidden="true" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Messages Stream */}
      <div
        className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-[#F7FAFD]"
        role="log"
        aria-live="polite"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words ${
                  isUser
                    ? 'bg-[#0B1E3D] text-white rounded-br-sm'
                    : 'bg-white border border-[#D6E2EF] text-[#102A43] rounded-bl-sm'
                }`}
              >
                {msg.content}
              </div>

              <div
                className={`mt-1.5 flex items-center gap-2.5 px-1 ${
                  isUser ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <span className="text-[11.5px] text-[#627D98] tabular-nums">
                  {isUser ? 'You' : 'VK AI'} · {msg.timestamp}
                </span>
                {!isUser && (
                  <CopyButton
                    text={msg.content}
                    label="Copy"
                    copiedLabel="Copied"
                    className="!py-1 !px-2 !text-[11.5px] !min-h-0"
                  />
                )}
              </div>
            </div>
          );
        })}

        {isEmptySession && !isSending && (
          <div className="pt-2">
            <p className="text-[12.5px] font-medium text-[#486581] mb-2.5">
              Quick prompts to try
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CHAT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void submitPrompt(suggestion)}
                  className="text-left p-3.5 rounded-xl bg-white border border-[#D6E2EF] hover:border-[#38BDF8] hover:bg-[#F0F8FF] text-[13.5px] text-[#102A43] leading-snug transition-colors cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {isSending && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl rounded-bl-sm bg-white border border-[#D6E2EF] text-[14px] text-[#486581]">
              <Loader2 className="w-4 h-4 text-[#0284C7] animate-spin" aria-hidden="true" />
              <span>Preparing response...</span>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[13.5px]"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{error}</p>
            </div>
            {failedHistory && (
              <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
                <button
                  type="button"
                  onClick={handleEditFailed}
                  disabled={isSending}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#FCA5A5] bg-white hover:bg-[#FEE2E2] text-[#991B1B] text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={isSending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3 sm:p-4 border-t border-[#E2EAF3] bg-white shrink-0"
      >
        <div className="flex items-end gap-2.5">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            placeholder="Ask about a customer email, sales follow-up, policy, or business task..."
            aria-label="Message input"
            disabled={isSending}
            className="flex-1 resize-none rounded-xl border border-[#D6E2EF] bg-[#F8FAFD] px-3.5 py-2.5 text-[14.5px] text-[#102A43] placeholder:text-[#829AB1] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors min-h-[52px] max-h-36 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            aria-label="Send message"
            className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 min-h-[48px] rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed text-white text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
