"use client";

import { useState, useEffect } from "react";
import {
  Bookmark,
  Plus,
  Trash2,
  Edit2,
  Search,
  Check,
  FileText,
  Tag,
  Share2,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import {
  IslamicNote,
  getLocalNotes,
  saveLocalNotes,
} from "@/hooks/use-firestore-query";

export default function NotesView() {
  const [notes, setNotes] = useState<IslamicNote[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeNote, setActiveNote] = useState<IslamicNote | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form state
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState("General");
  const [editTags, setEditTags] = useState("");

  useEffect(() => {
    const loaded = getLocalNotes();
    setNotes(loaded);
    if (loaded.length > 0) {
      setActiveNote(loaded[0]);
    }
  }, []);

  const handleCreateNewNote = () => {
    const newNote: IslamicNote = {
      id: `note_${Date.now()}`,
      title: "Untitled Note",
      content: "",
      category: "General",
      tags: ["Notes"],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    saveLocalNotes(updated);
    setActiveNote(newNote);
    setEditTitle(newNote.title);
    setEditContent(newNote.content);
    setEditCategory(newNote.category);
    setEditTags(newNote.tags.join(", "));
    setIsEditing(true);
  };

  const handleSaveNote = () => {
    if (!activeNote) return;
    const tagList = editTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const updatedNote: IslamicNote = {
      ...activeNote,
      title: editTitle || "Untitled Note",
      content: editContent,
      category: editCategory || "General",
      tags: tagList.length > 0 ? tagList : ["Notes"],
      updatedAt: Date.now(),
    };

    const updatedList = notes.map((n) =>
      n.id === updatedNote.id ? updatedNote : n
    );
    setNotes(updatedList);
    saveLocalNotes(updatedList);
    setActiveNote(updatedNote);
    setIsEditing(false);
    toast.success("Note saved successfully!");
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    saveLocalNotes(updated);
    if (activeNote?.id === id) {
      setActiveNote(updated[0] || null);
    }
    toast.success("Note deleted");
  };

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex h-full overflow-hidden bg-[#fdfaf4]">
      {/* Notes Sidebar List */}
      <div className="w-80 border-r border-amber-900/10 bg-white flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-emerald-700" />
            <h3 className="font-semibold text-sm text-slate-800">
              Knowledge Repository
            </h3>
          </div>
          <button
            onClick={handleCreateNewNote}
            className="p-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg transition-colors"
            title="Create New Note"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search saved notes..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-emerald-600 text-slate-800"
            />
          </div>
        </div>

        {/* Notes Items List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scroll">
          {filteredNotes.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No saved knowledge notes found.
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  onClick={() => {
                    setActiveNote(note);
                    setEditTitle(note.title);
                    setEditContent(note.content);
                    setEditCategory(note.category);
                    setEditTags(note.tags.join(", "));
                    setIsEditing(false);
                  }}
                  className={`p-3 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? "bg-emerald-50/90 border-emerald-300 text-emerald-950 shadow-2xs"
                      : "bg-white hover:bg-slate-50 border-transparent hover:border-slate-200 text-slate-700"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <h4 className="font-semibold text-xs truncate">
                      {note.title || "Untitled Note"}
                    </h4>
                    <span className="text-[10px] text-emerald-800 bg-emerald-100/60 px-1.5 py-0.5 rounded shrink-0">
                      {note.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {note.content || "Empty content..."}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Note Editor / Reader View */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#fdfaf4]">
        {activeNote ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Action Bar */}
            <div className="p-4 border-b border-amber-900/10 bg-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-100 text-amber-900">
                  {activeNote.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Last updated: {new Date(activeNote.updatedAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isEditing ? (
                  <button
                    onClick={handleSaveNote}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Note</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setEditTitle(activeNote.title);
                      setEditContent(activeNote.content);
                      setEditCategory(activeNote.category);
                      setEditTags(activeNote.tags.join(", "));
                      setIsEditing(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}

                <button
                  onClick={() => handleDeleteNote(activeNote.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                  title="Delete note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Note Content Area */}
            <div className="flex-1 overflow-y-auto p-8 custom-scroll max-w-4xl mx-auto w-full">
              {isEditing ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Note Title"
                    className="w-full text-xl font-bold bg-white border border-slate-200 rounded-xl p-3 focus:outline-emerald-600 text-slate-800"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      placeholder="Category (e.g. Fiqh, Hadith, Tafsir)"
                      className="text-xs bg-white border border-slate-200 rounded-lg p-2.5 focus:outline-emerald-600"
                    />
                    <input
                      type="text"
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                      placeholder="Tags (comma separated)"
                      className="text-xs bg-white border border-slate-200 rounded-lg p-2.5 focus:outline-emerald-600"
                    />
                  </div>

                  <textarea
                    rows={16}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    placeholder="Write your Islamic research insights, Quranic reflections, or Hadith benefits..."
                    className="w-full text-sm bg-white border border-slate-200 rounded-xl p-4 focus:outline-emerald-600 leading-relaxed font-sans"
                  />
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-8 border border-slate-200/90 shadow-2xs">
                  <h2 className="text-2xl font-bold text-slate-800 mb-4 font-serif">
                    {activeNote.title}
                  </h2>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {activeNote.tags?.map((t, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                      >
                        <Tag className="w-3 h-3 text-slate-400" />
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                    {activeNote.content}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
            Select a note or create a new one to begin.
          </div>
        )}
      </div>
    </div>
  );
}
