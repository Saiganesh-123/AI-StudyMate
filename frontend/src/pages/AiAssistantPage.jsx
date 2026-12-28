import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  Plus,
  MessageSquare,
  Trash2,
  BookOpen,
  Lightbulb,
  FileText,
  GraduationCap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { chatApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import { PageHeader, Card, Button, Skeleton } from '../components/common/UI';
import { AiBanner } from '../components/common/AiBanner';
import { MarkdownView } from '../components/common/MarkdownView';
import { formatRelativeTime } from '../utils/formatters';

const MODES = [
  { id: 'QA', label: 'Ask Question', icon: MessageSquare, hint: 'Direct academic answers & follow-ups' },
  { id: 'EXPLAIN', label: 'Explain Concept', icon: Lightbulb, hint: 'Deep intuition with analogies & examples' },
  { id: 'SUMMARY', label: 'Summarize Topic', icon: FileText, hint: 'Exam-ready bullet summary & checklist' },
];

const STARTERS = [
  'Explain dynamic programming memoization vs tabulation with a simple example',
  'Summarize ACID properties in database management systems',
  'How does Dijkstra’s shortest path algorithm handle edge relaxation?',
];

export default function AiAssistantPage() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [mode, setMode] = useState('QA');
  const [subjectContext, setSubjectContext] = useState('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);

  const loadSessions = async () => {
    try {
      const data = await chatApi.listSessions();
      setSessions(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not load conversation history.'));
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const selectSession = async (sessionId) => {
    setActiveSessionId(sessionId);
    setLoadingMessages(true);
    try {
      const detail = await chatApi.getSession(sessionId);
      setMessages(detail.messages || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load messages.'));
    } finally {
      setLoadingMessages(false);
    }
  };

  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setInput('');
  };

  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation();
    try {
      await chatApi.deleteSession(sessionId);
      toast.success('Conversation deleted.');
      if (activeSessionId === sessionId) {
        startNewChat();
      }
      await loadSessions();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete conversation.'));
    }
  };

  const handleSend = async (promptOverride = null) => {
    const text = (promptOverride ?? input).trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const res = await chatApi.sendMessage({
        sessionId: activeSessionId,
        message: text,
        mode,
        subjectContext: subjectContext.trim() || null,
      });
      setActiveSessionId(res.sessionId);
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      setInput('');
      await loadSessions();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'AI Assistant could not respond.'));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] min-h-[580px]">
      <PageHeader
        title="AI Learning Assistant"
        subtitle="Ask academic questions, unpack difficult concepts, and generate crisp topic summaries with saved history."
        action={
          <Button variant="secondary" onClick={startNewChat}>
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        }
      />

      <AiBanner feature="AI tutoring and topic summaries" />

      <div className="flex-1 grid lg:grid-cols-12 gap-5 min-h-0">
        {/* Sessions Sidebar */}
        <Card className="lg:col-span-3 p-3 flex flex-col min-h-0 overflow-hidden">
          <div className="px-2 py-1.5 mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-400">History</span>
            <span className="text-[11px] font-semibold text-ink-400">{sessions.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {loadingSessions ? (
              <div className="space-y-2 p-1">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : sessions.length === 0 ? (
              <p className="text-xs text-ink-400 text-center py-8 px-2">
                Your saved tutoring threads will appear here.
              </p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.sessionId}
                  onClick={() => selectSession(s.sessionId)}
                  className={`group flex items-start justify-between gap-2 p-2.5 rounded-xl cursor-pointer transition-colors ${
                    activeSessionId === s.sessionId
                      ? 'bg-brand-50 text-brand-800 border border-brand-100'
                      : 'hover:bg-slate-100 text-ink-700 border border-transparent'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{s.title}</p>
                    <p className="text-[10px] text-ink-400 mt-0.5">
                      {s.messageCount} msgs · {formatRelativeTime(s.lastMessageAt)}
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSession(e, s.sessionId)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50 transition-all shrink-0"
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-9 flex flex-col min-h-0 overflow-hidden">
          {/* Mode Bar */}
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {MODES.map(({ id, label, icon: Icon, hint }) => (
                <button
                  key={id}
                  onClick={() => setMode(id)}
                  title={hint}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    mode === id
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-white text-ink-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-ink-400" />
              <input
                type="text"
                placeholder="Subject context (optional)"
                value={subjectContext}
                onChange={(e) => setSubjectContext(e.target.value)}
                className="w-44 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {loadingMessages ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-2/3" />
                <Skeleton className="h-24 w-3/4" />
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
                <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center mb-4">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-ink-900">How can I help you learn today?</h3>
                <p className="text-sm text-ink-500 max-w-md mt-1.5">
                  Ask a question, paste notes to summarize, or pick a prompt below to start a persistent conversation.
                </p>
                <div className="mt-6 grid sm:grid-cols-3 gap-2.5 max-w-2xl w-full">
                  {STARTERS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSend(prompt)}
                      disabled={sending}
                      className="text-left p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-brand-50 hover:border-brand-200 text-xs font-medium text-ink-700 transition-all leading-relaxed"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'USER';
                return (
                  <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm ${
                        isUser
                          ? 'bg-brand-600 text-white rounded-br-md shadow-sm'
                          : 'bg-slate-50 border border-slate-200/80 text-ink-800 rounded-bl-md'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      ) : (
                        <MarkdownView content={msg.content} />
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="rounded-2xl rounded-bl-md bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce [animation-delay:120ms]" />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <div className="p-4 border-t border-slate-100 bg-white">
            <div className="flex items-end gap-2.5">
              <textarea
                rows={2}
                placeholder={
                  mode === 'SUMMARY'
                    ? 'Paste a topic or lecture notes to summarize…'
                    : mode === 'EXPLAIN'
                    ? 'Enter a difficult concept to break down step by step…'
                    : 'Ask any academic question or follow up on the previous answer…'
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-ink-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 focus:bg-white resize-none"
              />
              <Button onClick={() => handleSend()} loading={sending} disabled={!input.trim()} size="lg">
                <Send className="w-4 h-4" />
                Send
              </Button>
            </div>
            <p className="text-[11px] text-ink-400 mt-1.5">
              Press <kbd className="px-1 py-0.5 rounded bg-slate-100 font-mono">Enter</kbd> to send,{' '}
              <kbd className="px-1 py-0.5 rounded bg-slate-100 font-mono">Shift+Enter</kbd> for a new line.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
