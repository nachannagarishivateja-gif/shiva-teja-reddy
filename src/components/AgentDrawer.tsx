import { useEffect, useRef, useState } from 'react';
import { X, Send, Check, PlusCircle } from 'lucide-react';
import { STAGE_METADATA } from '../data/presets';
import type {
  AgentMessage,
  CareerWorkspaceState,
  ProposedAgentAction,
} from '../types/career';

interface AgentDrawerProps {
  open: boolean;
  state: CareerWorkspaceState;
  pendingPrompt: string | null;
  sending: boolean;
  errorMsg: string | null;
  onClose: () => void;
  onSendMessage: (message: string) => void;
  onApplyAction: (messageId: string, actionIndex: number, action: ProposedAgentAction) => void;
  onClearPendingPrompt: () => void;
}

const QUICK_PROMPTS = [
  'What should I focus on first this week?',
  'Which stream or electives keep my options widest?',
  'Suggest one weekend project for my portfolio',
  'Am I ready for any upcoming hackathons or grants?',
];

export function AgentDrawer({
  open,
  state,
  pendingPrompt,
  sending,
  errorMsg,
  onClose,
  onSendMessage,
  onApplyAction,
  onClearPendingPrompt,
}: AgentDrawerProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && pendingPrompt) {
      onSendMessage(pendingPrompt);
      onClearPendingPrompt();
    }
  }, [open, pendingPrompt, onSendMessage, onClearPendingPrompt]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, state.agentMessages.length, sending]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-drawer-title"
    >
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside className="w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="agent-drawer-title"
              className="font-display text-base font-semibold text-slate-900 truncate"
            >
              Personal Career Agent
            </h2>
            <p className="text-xs text-slate-500 truncate">
              Synced to {state.name} · {STAGE_METADATA[state.stage].shortLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Personal Career Agent"
            className="p-2 text-slate-400 hover:text-slate-900 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.agentMessages.map((msg: AgentMessage) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {msg.content}
              </div>

              {msg.role === 'assistant' &&
                msg.proposedActions &&
                msg.proposedActions.length > 0 && (
                  <div className="mt-2 space-y-1.5 max-w-[90%] w-full">
                    <p className="text-[11px] font-medium text-slate-500">
                      Proposed Action (You Decide)
                    </p>
                    {msg.proposedActions.map((act, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={act.applied}
                        onClick={() => onApplyAction(msg.id, idx, act)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                          act.applied
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-white border-blue-200 text-blue-800 hover:bg-blue-50'
                        }`}
                      >
                        <span className="truncate">{act.label}</span>
                        {act.applied ? (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}

              <span className="text-[11px] text-slate-400 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {sending && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-500 max-w-[85%]">
              Reviewing your roadmap, skills, and opportunities...
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
            >
              {errorMsg}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3 bg-white">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={sending}
                onClick={() => onSendMessage(q)}
                className="px-2.5 py-1 text-[11px] font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              maxLength={1200}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about streams, skills, projects, or internships..."
              className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message to Personal Career Agent"
              className="px-3.5 py-2 text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
