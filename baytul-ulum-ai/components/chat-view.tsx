"use client";
import { useRef, useCallback, useEffect } from "react";
import { Copy, Bookmark, Share2 } from "lucide-react";
import TranslationBar from "./translation-bar";
import { useChatStore } from "@/hooks/use-chat";
import { toast } from "sonner";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatAIText(text: string): string {
  if (!text || !text.trim()) return "";

  const placeholders: string[] = [];
  const ph = (html: string) => {
    placeholders.push(html);
    return `\u0000PH${placeholders.length - 1}\u0000`;
  };

  let s = text;

  s = s.replace(/```(\w*)\n?([\s\S]*?)```/g, (_m, _lang, code) =>
    ph(`<pre class="ai-code-block"><code>${escapeHtml(code.trimEnd())}</code></pre>`)
  );
  s = s.replace(/`([^`\n]+)`/g, (_m, code) =>
    ph(`<code class="ai-inline-code">${escapeHtml(code)}</code>`)
  );

  s = escapeHtml(s);

  s = s.replace(/^#### (.+)$/gm, '<h4 class="ai-h">$1</h4>');
  s = s.replace(/^### (.+)$/gm, '<h3 class="ai-h">$1</h3>');
  s = s.replace(/^## (.+)$/gm, '<h2 class="ai-h">$1</h2>');
  s = s.replace(/^# (.+)$/gm, '<h1 class="ai-h">$1</h1>');

  s = s.replace(/^---+$/gm, '<hr class="ai-hr">');

  s = s.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*(.+?)\*/g, "<em>$1</em>");

  s = s.replace(/^&gt;\s?(.+)$/gm, "<blockquote>$1</blockquote>");
  s = s.replace(/<\/blockquote>\n<blockquote>/g, "<br>");

  s = s.replace(
    /((?:\|.+\|)\n\|[-| :]+\|\n(?:\|.+\|\n?)+)/g,
    (block) => {
      const lines = block.trim().split("\n");
      if (lines.length < 2) return block;
      const hdr = lines[0]
        .split("|")
        .filter((c: string) => c.trim())
        .map((c: string) => `<th class="ai-th">${c.trim()}</th>`)
        .join("");
      const rows = lines
        .slice(2)
        .map((row: string) => {
          const cells = row
            .split("|")
            .filter((c: string) => c.trim())
            .map((c: string) => `<td class="ai-td">${c.trim()}</td>`)
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
      return `<table class="ai-table"><thead><tr>${hdr}</tr></thead><tbody>${rows}</tbody></table>`;
    }
  );

  s = s.replace(/(^[-*+]\s+.+\n?)+/gm, (block) => {
    const items = block
      .trim()
      .split("\n")
      .filter((l) => l.trim())
      .map((l) => `<li>${l.replace(/^[-*+]\s+/, "")}</li>`)
      .join("");
    return `<ul class="ai-ul">${items}</ul>`;
  });

  s = s.replace(/(^\d+\.\s+.+\n?)+/gm, (block) => {
    const items = block
      .trim()
      .split("\n")
      .filter((l) => l.trim())
      .map((l) => `<li>${l.replace(/^\d+\.\s+/, "")}</li>`)
      .join("");
    return `<ol class="ai-ol">${items}</ol>`;
  });

  const blockRe =
    /^<(?:h[1-6]|p|ul|ol|li|blockquote|pre|table|thead|tbody|tr|hr|div)/;
  s = s
    .split(/\n\n+/)
    .map((block) => {
      const t = block.trim();
      if (!t) return "";
      if (blockRe.test(t)) return t;
      return `<p>${t.replace(/\n/g, "<br>")}</p>`;
    })
    .join("\n");

  s = s.replace(/\u0000PH(\d+)\u0000/g, (_m, i) => placeholders[Number(i)]);

  return s || escapeHtml(text);
}

export default function ChatView() {
  const messages = useChatStore((s) => s.messages);
  const isTyping = useChatStore((s) => s.isTyping);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleCopy = useCallback((msgId: string) => {
    const msg = messages.find((m) => m.id === msgId);
    if (msg) {
      navigator.clipboard.writeText(msg.content).then(() => {
        toast.success("Copied to clipboard!");
      });
    }
  }, [messages]);

  const handleSave = useCallback((_msgId: string, content: string) => {
    try {
      const notes = JSON.parse(localStorage.getItem("baytul-notes") || "[]");
      notes.push({ id: Date.now(), content, savedAt: new Date().toISOString() });
      localStorage.setItem("baytul-notes", JSON.stringify(notes));
      toast.success("Note saved!");
    } catch {
      toast.error("Could not save note. Storage may be unavailable.");
    }
  }, []);

  const handleShare = useCallback((msgId: string) => {
    const url = `${window.location.origin}?msg=${msgId}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success("Share link copied!");
    });
  }, []);

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 chat-scroll"
    >
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex gap-3 max-w-[780px] w-full ${msg.role === "user" ? "ml-auto flex-row-reverse" : ""}`}
        >
          {msg.role === "user" ? (
            <div className="msg-avatar user-av">CD</div>
          ) : (
            <div className="msg-avatar ai-av font-amiri text-[13px]">ع</div>
          )}

          <div className="max-w-[calc(100%-46px)]">
            <div
              className={`msg-bubble ${msg.role === "user" ? "user-bubble" : ""}`}
            >
              {msg.role === "assistant" ? (
                msg.content ? (
                  <div
                    className="ai-content"
                    dir="rtl"
                    dangerouslySetInnerHTML={{
                      __html: formatAIText(msg.content),
                    }}
                  />
                ) : (
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                )
              ) : (
                <div>{msg.content}</div>
              )}
            </div>

            {msg.role === "assistant" && msg.content && (
              <>
                <div className="flex gap-1.5 mt-2.5">
                  <button
                    className="msg-action"
                    onClick={() => handleCopy(msg.id)}
                  >
                    <Copy size={11} />
                    <span>Copy</span>
                  </button>
                  <button
                    className="msg-action"
                    onClick={() => handleSave(msg.id, msg.content)}
                  >
                    <Bookmark size={11} />
                    <span>Save note</span>
                  </button>
                  <button
                    className="msg-action"
                    onClick={() => handleShare(msg.id)}
                  >
                    <Share2 size={11} />
                    <span>Share</span>
                  </button>
                </div>
                <TranslationBar
                  messageId={msg.id}
                  translations={msg.translations || {}}
                />
              </>
            )}
          </div>
        </div>
      ))}

      {isTyping && messages.length > 0 && messages[messages.length - 1]?.role === "user" && (
        <div className="flex gap-3 max-w-[780px] w-full">
          <div className="msg-avatar ai-av font-amiri text-[13px]">ع</div>
          <div className="msg-bubble">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
