
import { useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import {
  Camera,
  FileText,
  Mic,
  Send,
  X,
} from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isPending: boolean;
  language: string;
  attachment: File | null;
  onAttachmentChange: (file: File | null) => void;
}

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  isPending,
  language,
  attachment,
  onAttachmentChange,
}: ChatInputProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [isListening, setIsListening] = useState(false);

  const chooseFile = (file?: File) => {
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type) || file.size > 8 * 1024 * 1024) {
      window.alert("Choose a PDF or image up to 8 MB.");
      return;
    }

    onAttachmentChange(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending || (!value.trim() && !attachment)) return;

    // Call the parent handler while the original message is still available.
    onSubmit(event);

    // Clear the input immediately after submission.
    onChange("");
  };

  const listen = () => {
    type RecognitionResult = {
      results: ArrayLike<ArrayLike<{ transcript: string }>>;
    };

    type Recognition = {
      lang: string;
      start: () => void;
      onresult: ((event: RecognitionResult) => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
    };

    const SpeechRecognitionConstructor = (
      window as Window & {
        webkitSpeechRecognition?: new () => Recognition;
      }
    ).webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) {
      window.alert("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognitionConstructor();

    const languageCodes: Record<string, string> = {
      English: "en-IN",
      Tamil: "ta-IN",
      Hindi: "hi-IN",
      Telugu: "te-IN",
      Malayalam: "ml-IN",
      Kannada: "kn-IN",
    };

    recognition.lang = languageCodes[language] ?? "en-IN";

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) {
        onChange(`${value} ${transcript}`.trim());
      }
    };

    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    setIsListening(true);
    recognition.start();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <>
      {attachment && (
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-[#22b8cf]/30 bg-[#22b8cf]/5 p-3">
          <FileText size={18} className="shrink-0 text-[#0f766e]" />
          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
            {attachment.name}
          </span>
          <span className="text-[10px] text-slate-400">
            {(attachment.size / 1024 / 1024).toFixed(1)} MB
          </span>
          <button
            type="button"
            onClick={() => onAttachmentChange(null)}
            className="text-slate-400 hover:text-rose-500"
            aria-label="Remove attachment"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="sticky bottom-0 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-xl shadow-[#0f2c59]/5 backdrop-blur-xl dark:border-white/10 dark:bg-[#102239]/95"
        data-testid="chat-composer-form"
      >
        <div className="flex items-end gap-2">
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a medical or wellness question…"
            rows={2}
            disabled={isPending}
            className="min-h-[52px] flex-1 resize-none bg-transparent px-3 py-3 text-sm leading-6 text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-70 dark:text-white"
            aria-label="Type your medical question"
          />

          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              chooseFile(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(event) => {
              chooseFile(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />

          <div className="flex items-center gap-1 pb-1">
            <button
              type="button"
              disabled={isPending}
              onClick={() => fileRef.current?.click()}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-[#0f766e] disabled:opacity-40 dark:hover:bg-white/10"
              aria-label="Attach file"
            >
              <FileText size={17} />
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={() => cameraRef.current?.click()}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-[#0f766e] disabled:opacity-40 dark:hover:bg-white/10"
              aria-label="Open camera"
            >
              <Camera size={17} />
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={listen}
              className={`rounded-lg p-2 ${
                isListening
                  ? "bg-[#22b8cf]/15 text-[#0f766e]"
                  : "text-slate-400 hover:bg-slate-100 hover:text-[#0f766e]"
              }`}
              aria-label="Voice input"
            >
              <Mic size={17} />
            </button>

            <button
              type="submit"
              disabled={(!value.trim() && !attachment) || isPending}
              className="flex size-10 items-center justify-center rounded-xl bg-[#0f766e] text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send size={17} />
            </button>
          </div>
        </div>

        
      </form>
    </>
  );
}
