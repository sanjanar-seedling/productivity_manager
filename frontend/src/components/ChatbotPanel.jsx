import { useEffect, useMemo, useState } from 'react';

function formatTimestamp(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function ChatbotPanel() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    setLoadingHistory(true);

    try {
      const response = await fetch('/api/chat/history');
      if (!response.ok) {
        throw new Error(`Failed to fetch chat history: ${response.status}`);
      }

      const history = await response.json();
      setMessages(history);
      setError('');
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unexpected error while loading history');
    } finally {
      setLoadingHistory(false);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();

    const text = input.trim();
    if (!text) {
      return;
    }

    setSending(true);

    try {
      const response = await fetch('/api/chat/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.status}`);
      }

      const payload = await response.json();
      setMessages((currentMessages) => [...currentMessages, payload.userMessage, payload.botMessage]);
      setInput('');
      setError('');
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unexpected error while sending message');
    } finally {
      setSending(false);
    }
  }

  const quickPrompts = useMemo(
    () => [
      'What tasks are pending?',
      'Show overdue assignments',
      'What is my productivity today?',
      'When did I complete a task?',
      'Show completed tasks'
    ],
    []
  );

  return (
    <section className="section-card fade-rise">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">AI Productivity Assistant</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Keyword-based assistant with saved chat history</p>
        </div>
      </div>

      <div className="mt-4 h-[360px] overflow-y-auto rounded-2xl border border-slate-200 bg-white/60 p-3 dark:border-slate-700 dark:bg-slate-900/50">
        {loadingHistory ? <p className="text-sm text-slate-500 dark:text-slate-400">Loading chat history...</p> : null}
        {!loadingHistory && messages.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No chat messages yet. Ask your first productivity question.</p>
        ) : null}

        <ul className="space-y-3">
          {messages.map((message) => {
            const isUser = message.role === 'USER';

            return (
              <li key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <article
                  className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                    isUser
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                  <p className={`mt-1 text-[11px] ${isUser ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {formatTimestamp(message.createdAt)}
                  </p>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => setInput(prompt)}
            className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form className="mt-3 flex gap-2" onSubmit={sendMessage}>
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about pending, overdue, completed, or productivity..."
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-teal-500 transition focus:ring-2 dark:border-slate-700 dark:bg-slate-900"
        />
        <button
          type="submit"
          disabled={sending}
          className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>

      {error ? <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{error}</p> : null}
    </section>
  );
}
