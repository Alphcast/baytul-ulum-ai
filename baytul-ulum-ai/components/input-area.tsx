"use client";
import { useRef, useCallback } from "react";
import { Paperclip, Send } from "lucide-react";

interface InputAreaProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
  onAttachFile?: () => void;
}

export default function InputArea({ onSendMessage, disabled, onAttachFile }: InputAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const autoResize = useCallback(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = Math.min(ta.scrollHeight, 150) + "px";
    }
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const ta = textareaRef.current;
        if (ta && ta.value.trim()) {
          onSendMessage(ta.value.trim());
          ta.value = "";
          autoResize();
        }
      }
    },
    [onSendMessage, autoResize]
  );

  const handleSend = useCallback(() => {
    const ta = textareaRef.current;
    if (ta && ta.value.trim()) {
      onSendMessage(ta.value.trim());
      ta.value = "";
      autoResize();
    }
  }, [onSendMessage, autoResize]);

  const handleHintClick = useCallback(
    (text: string) => {
      const ta = textareaRef.current;
      if (ta) {
        ta.value = text;
        ta.focus();
        autoResize();
      }
    },
    [autoResize]
  );

  const hints = [
    { icon: "🕌", text: "Ayat al-Kursi", prompt: "Recite Ayat al-Kursi" },
    { icon: "⚖️", text: "Ask a ruling", prompt: "What is the ruling on..." },
    { icon: "ع", text: "Translate Arabic", prompt: "Translate this Arabic:" },
    { icon: "📜", text: "Find hadith", prompt: "Find a hadith about..." },
    { icon: "🤲", text: "Find du'a", prompt: "Du'a for..." },
  ];

  return (
    <div className="px-6 py-4 bg-white border-t border-slate-200">
      <div className="input-wrap">
        <textarea
          ref={textareaRef}
          className="input-textarea"
          rows={1}
          placeholder="Ask about Qur'an, Hadith, Fiqh, Seerah, Arabic…"
          onKeyDown={handleKeyDown}
          onInput={autoResize}
          disabled={disabled}
        />
        <div className="flex gap-1.5 items-center">
          <button
            className="tool-btn"
            title="Attach file"
            onClick={onAttachFile}
          >
            <Paperclip size={14} />
          </button>
          <button
            className="tool-btn"
            title="Arabic keyboard"
            onClick={() => {
              const ta = textareaRef.current;
              if (ta) {
                const arabic = "بسم الله الرحمن الرحيم";
                ta.value = ta.value + arabic;
                ta.focus();
                autoResize();
              }
            }}
          >
            <span className="font-amiri text-[13px] text-slate-500">ع</span>
          </button>
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={disabled}
            title="Send"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
      <div className="flex gap-1.5 mt-2 flex-wrap">
        {hints.map((h) => (
          <span
            key={h.text}
            className="hint-chip"
            onClick={() => handleHintClick(h.prompt)}
          >
            {h.icon} {h.text}
          </span>
        ))}
      </div>
    </div>
  );
}
