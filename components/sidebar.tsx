"use client";

import {
  Sparkles,
  BookOpen,
  Volume2,
  Bookmark,
  Bell,
  Settings,
  Plus,
  Trash2,
  Compass,
  MessageSquare,
  Moon,
} from "lucide-react";
import { useChatStore, ViewType } from "@/hooks/use-chat";
import { useChatsQuery, useDeleteChatMutation } from "@/hooks/use-firestore-query";
import { cn } from "@/lib/utils";

interface SidebarProps {
  onOpenSettings: () => void;
  onOpenReminders: () => void;
}

export default function Sidebar({ onOpenSettings, onOpenReminders }: SidebarProps) {
  const { currentView, setCurrentView, activeChatId, setActiveChatId, resetChat, setChatTitle } =
    useChatStore();
  const { data: chats = [] } = useChatsQuery();
  const deleteChatMutation = useDeleteChatMutation();

  const handleNewChat = () => {
    resetChat();
    setCurrentView("welcome");
  };

  const handleSelectChat = (chat: { id: string; title: string }) => {
    setActiveChatId(chat.id);
    setChatTitle(chat.title);
    setCurrentView("chat");
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    deleteChatMutation.mutate(chatId);
    if (activeChatId === chatId) {
      handleNewChat();
    }
  };

  const navItems: Array<{ view: ViewType; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { view: "welcome", label: "AI Research Assistant", icon: Sparkles },
    { view: "quran", label: "Noble Qur'an Audio", icon: Volume2 },
    { view: "library", label: "Islamic Library", icon: BookOpen },
    { view: "adhkar", label: "Adhkar & Tasbeeh", icon: Moon },
    { view: "notes", label: "Saved Knowledge & Notes", icon: Bookmark },
  ];

  return (
    <aside className="sidebar select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-emerald-800/60 bg-emerald-950/40">
        <span className="logo-arabic">بَيْتُ العُلُومِ الذَّكِي</span>
        <span className="logo-english">Baytul&apos; Ulum AI</span>
        <span className="logo-tagline">Scholarly Islamic Intelligence</span>
      </div>

      {/* New Conversation Button */}
      <div className="p-3">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 text-white text-xs font-semibold tracking-wide transition-all shadow-sm border border-emerald-500/30 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>New Research Query</span>
        </button>
      </div>

      {/* Main Navigation */}
      <div className="sidebar-scroll overflow-y-auto flex-1 px-1 py-2">
        <div className="nav-label">Core Knowledge Hub</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.view && !activeChatId;
          return (
            <button
              key={item.view}
              onClick={() => {
                setActiveChatId(null);
                setCurrentView(item.view);
              }}
              className={cn("nav-item w-full text-left", isActive && "active")}
            >
              <Icon className={cn("w-4 h-4", isActive ? "text-amber-400" : "text-emerald-300/70")} />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Saved Research History */}
        <div className="nav-label mt-4 flex items-center justify-between pr-3">
          <span>Recent Inquiries</span>
          <span className="text-[10px] text-emerald-400/60 font-mono">{chats.length}</span>
        </div>

        <div className="space-y-0.5 px-2 mt-1">
          {chats.length === 0 ? (
            <div className="px-3 py-3 text-[11.5px] text-emerald-300/50 italic">
              No recent dialogues saved yet.
            </div>
          ) : (
            chats.map((chat) => {
              const isSelected = activeChatId === chat.id && currentView === "chat";
              return (
                <div
                  key={chat.id}
                  onClick={() => handleSelectChat(chat)}
                  className={cn(
                    "group flex items-center justify-between px-2.5 py-2 rounded-md text-xs cursor-pointer transition-colors",
                    isSelected
                      ? "bg-emerald-800/80 text-amber-200 font-medium"
                      : "text-emerald-100/75 hover:bg-emerald-900/50 hover:text-white"
                  )}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <MessageSquare className={cn("w-3.5 h-3.5 shrink-0", isSelected ? "text-amber-400" : "text-emerald-400/60")} />
                    <span className="truncate">{chat.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteChat(e, chat.id)}
                    title="Delete inquiry"
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-emerald-400/60 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer controls */}
      <div className="p-2.5 border-t border-emerald-800/50 bg-emerald-950/60 flex items-center justify-between text-xs text-emerald-200/80">
        <button
          onClick={onOpenReminders}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-emerald-800/50 hover:text-white transition-colors"
          title="Prayer & Adhkar Reminders"
        >
          <Bell className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[11.5px]">Reminders</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-emerald-800/50 hover:text-white transition-colors"
          title="Settings & System Status"
        >
          <Settings className="w-3.5 h-3.5 text-emerald-300" />
          <span className="text-[11.5px]">Settings</span>
        </button>
      </div>
    </aside>
  );
}
