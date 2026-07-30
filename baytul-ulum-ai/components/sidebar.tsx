"use client";

interface SidebarProps {
  currentView: "welcome" | "chat" | "notes" | "quran-mp3" | "library";
  onShowWelcome: () => void;
  onStartChat: (topic: string) => void;
  onOpenModal: () => void;
  chatHistory: { title: string; time: string; id?: string; active?: boolean }[];
  onSelectChat?: (chatId: string) => void;
  onDeleteChat?: (chatId: string) => void;
  onMyNotes?: () => void;
  onAskScholar?: () => void;
  onQuranMp3?: () => void;
  onLibrary?: () => void;
  onOpenReminders?: () => void;
}

export default function Sidebar({
  currentView,
  onShowWelcome,
  onStartChat,
  onOpenModal,
  chatHistory,
  onSelectChat,
  onDeleteChat,
  onMyNotes,
  onAskScholar,
  onQuranMp3,
  onLibrary,
  onOpenReminders,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="p-5 pb-4 border-b border-white/8">
        <span className="logo-arabic">بَيْتُ العُلُوم</span>
        <span className="logo-english">Baytul&apos; Ulum AI</span>
        <span className="logo-tagline">The House of Knowledge</span>
      </div>

      <div className="py-3">
        <div className="nav-label">Main</div>
        <a
          className={`nav-item ${currentView === "welcome" ? "active" : ""}`}
          onClick={onShowWelcome}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Home
        </a>
        <a className="nav-item" onClick={onOpenModal}>
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
          New Lesson
        </a>
        <a
          className={`nav-item ${currentView === "notes" ? "active" : ""}`}
          onClick={onMyNotes}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          My Notes
        </a>
        <a className="nav-item" onClick={onAskScholar}>
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
          </svg>
          Ask a Scholar
          <span className="nav-badge">NEW</span>
        </a>
        <a className="nav-item" onClick={onOpenReminders}>
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
          Reminders
        </a>
      </div>

      <div className="py-1">
        <div className="nav-label">Library</div>
        <a className="nav-item" onClick={() => onStartChat("quran")}>
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
          </svg>
          Qur&apos;an & Tafsir
        </a>
        <a className="nav-item" onClick={() => onStartChat("hadith")}>
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          Hadith Collection
        </a>
        <a className="nav-item" onClick={() => onStartChat("fiqh")}>
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          Fiqh & Rulings
        </a>
        <a className="nav-item" onClick={() => onStartChat("history")}>
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Islamic History
        </a>
        <a
          className={`nav-item ${currentView === "library" ? "active" : ""}`}
          onClick={onLibrary}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" />
            <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
          </svg>
          Islamic Library
        </a>
        <a
          className={`nav-item ${currentView === "quran-mp3" ? "active" : ""}`}
          onClick={onQuranMp3}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
          Qur&apos;an MP3
        </a>
      </div>

      <div className="nav-label" style={{ paddingTop: 4 }}>Recent Chats</div>
      <div className="flex-1 overflow-y-auto px-3 sidebar-scroll">
        {chatHistory.length === 0 && (
          <div className="text-[11px] text-white/20 px-2 py-2">No conversations yet</div>
        )}
        {chatHistory.map((chat, i) => (
          <div
            key={chat.id || i}
            className={`chat-item ${chat.active ? "active" : ""}`}
            onClick={() => chat.id && onSelectChat?.(chat.id)}
          >
            {chat.title}
            <span className="chat-time">{chat.time}</span>
          </div>
        ))}
      </div>

      <button className="new-chat-btn" onClick={onShowWelcome}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        New Conversation
      </button>

      <div className="sidebar-footer">
        <div className="avatar">CD</div>
        <div className="flex-1">
          <div className="text-[12.5px] text-white font-medium">Cast Dev</div>
          <div className="text-[10px] text-white/40">Free Plan</div>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="2" style={{ cursor: "pointer" }}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14" />
        </svg>
      </div>
    </aside>
  );
}
