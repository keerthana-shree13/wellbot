
import { Bot, Copy, Volume2, ShieldAlert } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/lib/types";

interface ChatMessageProps {
  message: Message;
  userName?: string;
  copied: boolean;
  onCopy: (message: Message) => void;
  onSpeak: (message: Message) => void;
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export default function ChatMessage({
  message,
  userName,
  copied,
  onCopy,
  onSpeak,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <article
      className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
      data-testid={`chat-message-${message.role}-${message.id}`}
    >
      <div
        className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
          isUser
            ? "order-2 bg-[#0f2c59] text-white"
            : "bg-[#22b8cf]/15 text-[#0f766e]"
        }`}
      >
        {isUser ? (
          <span className="text-xs font-bold">
            {userName?.slice(0, 1).toUpperCase() ?? "U"}
          </span>
        ) : (
          <Bot size={17} />
        )}
      </div>

      <div className={`min-w-0 max-w-[88%] ${isUser ? "order-1" : ""}`}>
        <div
          className={`rounded-2xl p-4 text-sm leading-7 shadow-sm ${
            isUser
              ? "rounded-tr-sm bg-gradient-to-br from-[#0f766e] to-[#0f2c59] text-white"
              : "rounded-tl-sm border border-slate-200/80 bg-white text-slate-700 dark:border-white/10 dark:bg-[#142740] dark:text-slate-100"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">
              {message.content}
            </p>
          ) : (
            <div className="prose prose-sm max-w-none break-words dark:prose-invert prose-headings:mb-3 prose-headings:mt-5 prose-headings:font-semibold prose-p:my-3 prose-li:my-1 prose-ul:my-3 prose-ol:my-3 prose-strong:font-semibold prose-hr:my-5 prose-table:block prose-table:overflow-x-auto">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {message.urgent && !isUser && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold leading-5 text-rose-900 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200">
              <ShieldAlert className="mt-0.5 shrink-0" size={15} />
              If this is happening now, contact local emergency services or
              go to the nearest emergency department.
            </div>
          )}
        </div>

        <div
          className={`mt-2 flex items-center gap-3 text-[10px] text-slate-400 ${
            isUser ? "justify-end" : ""
          }`}
        >
          <span>{formatTime(message.created_at)}</span>

          {!isUser && (
            <>
              <button
                onClick={() => onCopy(message)}
                className="hover:text-[#0f766e]"
                aria-label="Copy response"
              >
                {copied ? "Copied" : <Copy size={13} />}
              </button>

              <button
                onClick={() => onSpeak(message)}
                className="hover:text-[#0f766e]"
                aria-label="Read response aloud"
              >
                <Volume2 size={13} />
              </button>

              {message.is_fallback && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 font-bold text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                  Demo fallback
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
