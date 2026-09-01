"use client";

import { useEffect, useRef } from "react";
import Markdown from "react-markdown";
import {
  Sparkles,
  User,
  Copy,
  Check,
  Bookmark,
  Volume2,
  Share2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useChatStore, ChatMessage } from "@/hooks/use-chat";
import { getLocalNotes, saveLocalNotes } from "@/hooks/use-firestore-query";

interface ChatViewProps {
  messages: ChatMessage[];
  isTyping: boolean;
}

export default function ChatView({ messages, isTyping }: ChatViewProps) {
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    toast.success("Text copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveToNotes = (msg: ChatMessage) => {
    const existing = getLocalNotes();
    const title = msg.content.slice(0, 40).replace(/[#*`_]/g, "").trim() + "...";
    const newNote = {
      id: `note_${Date.now()}`,
      title: title || "Islamic Research Excerpt",
      content: msg.content,
      category: "Research",
      tags: ["AI Assistant", "Saved Excerpt"],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    saveLocalNotes([newNote, ...existing]);
    toast.success("Saved to your Knowledge & Notes repository!");
  };

  const handleSpeak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Speech synthesis not supported on this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[#*`_]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
    toast.info("Audio playback started.");
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 chat-scroll max-w-4xl mx-auto w-full space-y-6">
      {messages.map((msg) => {
        const isAssistant = msg.role === "assistant";
        return (
          <div
            key={msg.id}
            className={`flex gap-3.5 ${isAssistant ? "items-start" : "items-start flex-row-reverse"}`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                isAssistant
                  ? "bg-emerald-800 text-amber-300 border border-emerald-600/40"
                  : "bg-slate-800 text-white"
              }`}
            >
              {isAssistant ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div
              className={`flex-1 max-w-[88%] rounded-2xl p-4 sm:p-5 shadow-xs text-sm leading-relaxed ${
                isAssistant
                  ? "bg-white border border-emerald-900/10 text-slate-800"
                  : "bg-emerald-700 text-white font-medium ml-auto"
              }`}
            >
              {isAssistant ? (
                <div>
                  <div className="markdown-body space-y-3 prose prose-emerald prose-sm max-w-none text-slate-800">
                    <Markdown>{msg.content}</Markdown>
                  </div>

                  {/* Actions footer for assistant message */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="text-[11px] text-emerald-800/60 font-medium">
                      Baytul&apos; Ulum AI • Verified Knowledge
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopy(msg.content, msg.id)}
                        className="p-1.5 hover:bg-slate-100 hover:text-slate-700 rounded-md transition-colors"
                        title="Copy text"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => handleSpeak(msg.content)}
                        className="p-1.5 hover:bg-slate-100 hover:text-slate-700 rounded-md transition-colors"
                        title="Listen to response"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleSaveToNotes(msg)}
                        className="p-1.5 hover:bg-slate-100 hover:text-slate-700 rounded-md transition-colors"
                        title="Save to Notes repository"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">{msg.content}</div>
              )}
            </div>
          </div>
        );
      })}

      {/* Typing indicator */}
      {isTyping && (
        <div className="flex gap-3.5 items-start">
          <div className="w-8 h-8 rounded-full bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0 border border-emerald-600/40 animate-pulse">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="bg-white border border-emerald-900/10 rounded-2xl px-5 py-4 shadow-xs flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]" />
            </div>
            <span className="text-xs text-slate-500 font-medium ml-2">
              Consulting Islamic references &amp; formulating scholarly response...
            </span>
          </div>
        </div>
      )}

      <div ref={scrollEndRef} />
    </div>
  );
}
