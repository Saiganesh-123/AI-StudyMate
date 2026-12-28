import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useAiStatus } from '../../context/AiStatusContext';

export function AiBanner({ feature = 'AI features' }) {
  const { aiStatus, refreshAiStatus } = useAiStatus();

  if (!aiStatus.checked || aiStatus.configured) {
    return null;
  }

  return (
    <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 flex items-start gap-3">
      <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
        <AlertTriangle className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-900">
          AI Provider Not Configured — {feature} require an API key
        </p>
        <p className="text-xs text-amber-800/90 mt-1 leading-relaxed">
          Set <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-[11px]">AI_API_KEY</code>{' '}
          (or <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-[11px]">GEMINI_API_KEY</code> /{' '}
          <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-[11px]">OPENAI_API_KEY</code>) in your
          backend environment and restart Spring Boot. API keys are never stored in the frontend.
        </p>
      </div>
      <button
        onClick={refreshAiStatus}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200/80 px-2.5 py-1.5 rounded-lg transition-colors shrink-0"
        title="Re-check AI configuration"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        Retry
      </button>
    </div>
  );
}
