"use client";

import { useState } from "react";
import { X, Settings, Activity, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleRunDiagnostics = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/test", { method: "POST" });
      const data = await res.json();
      setTestResult(data);
      if (data.ok) {
        toast.success(`AI Connection Test Succeeded via ${data.provider}!`);
      } else {
        toast.error("AI provider returned an error.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Diagnostics test failed";
      setTestResult({ ok: false, error: msg });
      toast.error(msg);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-emerald-950 text-white">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-300" />
            <h3 className="font-bold text-base">System Settings &amp; Diagnostics</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-emerald-800 text-emerald-200 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scroll">
          {/* AI Connection Test */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-700" />
                AI Model Connectivity Test
              </h4>
              <button
                onClick={handleRunDiagnostics}
                disabled={testing}
                className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-700 text-white rounded-md text-xs font-medium flex items-center gap-1.5 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${testing ? "animate-spin" : ""}`} />
                <span>{testing ? "Testing..." : "Test AI Key"}</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Verifies live server connectivity to Google Gemini, OpenRouter, or OpenAI.
            </p>

            {testResult && (
              <div
                className={`p-3 rounded-lg text-xs border ${
                  testResult.ok
                    ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                    : "bg-red-50 text-red-900 border-red-200"
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  {testResult.ok ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Connected to {testResult.provider} ({testResult.model})</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                      <span>Connection Error</span>
                    </>
                  )}
                </div>
                {testResult.ok ? (
                  <p className="font-mono text-[11px] text-emerald-800">
                    Response: {testResult.content} ({testResult.elapsed}ms)
                  </p>
                ) : (
                  <p className="font-mono text-[11px] text-red-700">
                    {testResult.error || "No API key responded"}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Fiqh & Madhhab Guidance */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-950">
            <h4 className="font-bold mb-1 text-amber-900">Fiqh Stance &amp; Verification</h4>
            <p className="leading-relaxed text-amber-900/80">
              Baytul&apos; Ulum AI presents rulings grounded in the four recognized Sunni Madhhabs (Hanafi, Maliki, Shafi&apos;i, Hanbali) and classical consensus (Ijma&apos;). For critical personal life decisions, always verify with a local scholar.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
