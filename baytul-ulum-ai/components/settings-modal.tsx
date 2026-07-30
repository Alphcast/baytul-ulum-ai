"use client";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  if (!open) return null;

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>Settings</h3>
        <p>Manage your Baytul&apos; Ulum AI preferences.</p>

        <div style={{ marginBottom: 16 }}>
          <div className="panel-title">AI Provider</div>
          <div className="bg-slate-50 border border-slate-100 rounded-md p-3 mb-3">
            <div className="prayer-row">
              <span className="prayer-name">Provider</span>
              <span className="prayer-time">OpenRouter</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">Model</span>
              <span className="prayer-time">Gemini 2.0 Flash</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">Language</span>
              <span className="prayer-time">العربية</span>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div className="panel-title">Translation Languages</div>
          <div className="bg-slate-50 border border-slate-100 rounded-md p-3">
            <div className="prayer-row">
              <span className="prayer-name">English</span>
              <span className="prayer-time">✓</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">Français</span>
              <span className="prayer-time">✓</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">Yorùbá</span>
              <span className="prayer-time">✓</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">Español</span>
              <span className="prayer-time">✓</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">中文</span>
              <span className="prayer-time">✓</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">Português</span>
              <span className="prayer-time">✓</span>
            </div>
            <div className="prayer-row">
              <span className="prayer-name">日本語</span>
              <span className="prayer-time">✓</span>
            </div>
          </div>
        </div>

        <button className="modal-close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
