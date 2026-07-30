"use client";
import { Search, Share2, Settings } from "lucide-react";

interface TopBarProps {
  title: string;
  onSearch?: () => void;
  onShare?: () => void;
  onSettings?: () => void;
}

export default function TopBar({ title, onSearch, onShare, onSettings }: TopBarProps) {
  return (
    <div className="topbar">
      <div className="text-[15px] font-semibold text-slate-800">{title}</div>
      <div className="model-chip">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[13px] h-[13px]">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
        Scholar Mode
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[11px] h-[11px]">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button className="icon-btn" title="Search" onClick={onSearch}>
          <Search size={15} />
        </button>
        <button className="icon-btn" title="Share" onClick={onShare}>
          <Share2 size={15} />
        </button>
        <button className="icon-btn" title="Settings" onClick={onSettings}>
          <Settings size={15} />
        </button>
      </div>
    </div>
  );
}
