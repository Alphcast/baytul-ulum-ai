"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Paperclip, Sparkles, CornerDownLeft } from "lucide-react";
import { toast } from "sonner";

interface InputAreaProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
}

export default function InputArea({ onSendMessage, disabled }: InputAreaProps) {
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    if (!input.trim() || disabled) return;
    onSendMessage(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleSpeech = () => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsRecording(true);
        toast.info("Listening... speak your Islamic inquiry");
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join("");
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = (event: any) => {
        console.error("Speech error:", event);
        setIsRecording(false);
        toast.error("Speech recognition failed or permission denied");
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error(err);
      setIsRecording(false);
    }
  };

  return (
    <div className="p-4 border-t border-amber-900/10 bg-white/95 backdrop-blur-md">
      <div className="max-w-4xl mx-auto">
        <div className="relative flex items-end gap-2 bg-[#fdfaf4] border border-emerald-900/20 focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/10 rounded-2xl p-2 shadow-xs transition-all">
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={toggleSpeech}
            className={`p-2.5 rounded-xl transition-colors ${
              isRecording
                ? "bg-red-500 text-white animate-pulse"
                : "text-slate-400 hover:text-emerald-700 hover:bg-emerald-50"
            }`}
            title={isRecording ? "Stop listening" : "Speak query (Speech to Text)"}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Ask anything on Qur'an, Hadith, Fiqh, Seerah, Du'as, or Islamic History..."
            className="flex-1 max-h-40 min-h-[42px] py-2 px-2 text-sm bg-transparent outline-hidden resize-none text-slate-800 placeholder:text-slate-400 leading-relaxed font-sans"
          />

          {/* Send Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!input.trim() || disabled}
            className={`p-2.5 rounded-xl transition-all flex items-center justify-center ${
              input.trim() && !disabled
                ? "bg-emerald-800 hover:bg-emerald-700 text-white shadow-xs active:scale-95 cursor-pointer"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
            title="Send inquiry (Enter)"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        {/* Footnote */}
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-2">
          <span>Press Enter to send, Shift+Enter for new line</span>
          <span className="text-emerald-700/80 font-medium">
            AI grounded in authenticated Sunni scholarship
          </span>
        </div>
      </div>
    </div>
  );
}
