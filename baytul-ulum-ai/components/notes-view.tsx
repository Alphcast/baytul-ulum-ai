"use client";
import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface NotesViewProps {
  onBack: () => void;
}

interface SavedNote {
  id: number;
  content: string;
  savedAt: string;
}

const NOTES_KEY = "baytul-notes";

function loadNotes(): SavedNote[] {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function NotesView({ onBack }: NotesViewProps) {
  const [notes, setNotes] = useState<SavedNote[]>([]);

  useEffect(() => {
    setNotes(loadNotes());
  }, []);

  const handleCopy = useCallback((content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      toast.success("Copied to clipboard!");
    }).catch(() => {});
  }, []);

  const handleDelete = useCallback((noteId: number) => {
    const updated = notes.filter((n) => n.id !== noteId);
    localStorage.setItem(NOTES_KEY, JSON.stringify(updated));
    setNotes(updated);
    toast.success("Note deleted");
  }, [notes]);

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="icon-btn"
          style={{ width: 32, height: 32 }}
        >
          <ArrowLeft size={15} />
        </button>
        <div>
          <div className="text-[16px] font-semibold text-slate-800">My Notes</div>
          <div className="text-[12px] text-slate-400">
            {notes.length} saved note{notes.length !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-[40px] mb-3">📝</div>
          <div className="text-[15px] text-slate-500 font-medium">No notes yet</div>
          <div className="text-[13px] text-slate-400 mt-1">
            Click &quot;Save note&quot; on any AI response to save it here.
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-w-[780px]">
          {notes.map((note) => (
            <div
              key={note.id}
              className="msg-bubble"
              style={{ maxWidth: "100%" }}
            >
              <div className="text-[11px] text-emerald-600 font-medium uppercase tracking-wide mb-2">
                {new Date(note.savedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div className="text-[13px] text-slate-600 leading-relaxed whitespace-pre-wrap">
                {note.content}
              </div>
              <div className="flex gap-1.5 mt-3">
                <button
                  className="msg-action"
                  onClick={() => handleCopy(note.content)}
                >
                  📋 Copy
                </button>
                <button
                  className="msg-action"
                  onClick={() => handleDelete(note.id)}
                >
                  <Trash2 size={11} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
