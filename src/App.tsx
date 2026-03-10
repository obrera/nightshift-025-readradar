import type { ChangeEvent, ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { SUBJECTS } from './data';
import {
  debounceValue,
  loadQueue,
  makeQueueItem,
  normalizeSearchDoc,
  normalizeSubjectWork,
  parseQueueJson,
  saveQueue,
  statusLabel,
} from './lib';
import type { QueueItem, QueueStatus, SearchBook } from './types';

interface SearchState {
  loading: boolean;
  error: string | null;
  books: SearchBook[];
}

const EMPTY_SEARCH: SearchState = {
  loading: false,
  error: null,
  books: [],
};

const DEFAULT_SUBJECT = SUBJECTS[0] ?? {
  value: 'fantasy',
  label: 'Fantasy',
  description: 'Epic worlds, magic systems, cult favorites.',
};

function App() {
  const [query, setQuery] = useState('octavia butler');
  const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
  const [selectedSubject, setSelectedSubject] = useState(DEFAULT_SUBJECT.value);
  const [subjectBooks, setSubjectBooks] = useState<SearchBook[]>([]);
  const [subjectLoading, setSubjectLoading] = useState(false);
  const [subjectError, setSubjectError] = useState<string | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>(() => loadQueue());
  const [importMessage, setImportMessage] = useState<string | null>(null);

  useEffect(() => {
    saveQueue(queue);
  }, [queue]);

  useEffect(() => {
    let cancelled = false;

    async function searchBooks(): Promise<void> {
      const trimmed = query.trim();
      if (!trimmed) {
        setSearch(EMPTY_SEARCH);
        return;
      }

      setSearch((current) => ({ ...current, loading: true, error: null }));
      await debounceValue(trimmed, 350);

      if (cancelled) {
        return;
      }

      try {
        const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=12`);
        if (!response.ok) {
          throw new Error(`Search request failed with ${response.status}`);
        }

        const payload = (await response.json()) as { docs?: Record<string, unknown>[] };
        const books = (payload.docs ?? [])
          .map((doc) => normalizeSearchDoc(doc))
          .filter((book): book is SearchBook => book !== null);

        if (!cancelled) {
          setSearch({ loading: false, error: null, books });
        }
      } catch (error) {
        if (!cancelled) {
          setSearch({
            loading: false,
            error: error instanceof Error ? error.message : 'Unable to load search results.',
            books: [],
          });
        }
      }
    }

    void searchBooks();

    return () => {
      cancelled = true;
    };
  }, [query]);

  useEffect(() => {
    let cancelled = false;

    async function loadSubject(): Promise<void> {
      setSubjectLoading(true);
      setSubjectError(null);

      try {
        const response = await fetch(`https://openlibrary.org/subjects/${selectedSubject}.json?limit=10`);
        if (!response.ok) {
          throw new Error(`Subject request failed with ${response.status}`);
        }

        const payload = (await response.json()) as { works?: Record<string, unknown>[] };
        const works = (payload.works ?? [])
          .map((work) => normalizeSubjectWork(work))
          .filter((book): book is SearchBook => book !== null);

        if (!cancelled) {
          setSubjectBooks(works);
          setSubjectLoading(false);
        }
      } catch (error) {
        if (!cancelled) {
          setSubjectError(error instanceof Error ? error.message : 'Unable to load subject trends.');
          setSubjectBooks([]);
          setSubjectLoading(false);
        }
      }
    }

    void loadSubject();

    return () => {
      cancelled = true;
    };
  }, [selectedSubject]);

  const stats = useMemo(() => {
    const toRead = queue.filter((item) => item.status === 'to-read').length;
    const reading = queue.filter((item) => item.status === 'reading').length;
    const finished = queue.filter((item) => item.status === 'finished').length;
    const pagesEstimate = queue.reduce((total, item) => total + (item.pages ?? 320), 0);
    const completionRate = queue.length === 0 ? 0 : Math.round((finished / queue.length) * 100);

    return { toRead, reading, finished, pagesEstimate, completionRate };
  }, [queue]);

  const featuredSubject = SUBJECTS.find((subject) => subject.value === selectedSubject) ?? DEFAULT_SUBJECT;

  function upsertBook(book: SearchBook): void {
    setQueue((current) => {
      if (current.some((item) => item.id === book.id)) {
        return current;
      }

      return [makeQueueItem(book), ...current];
    });
  }

  function updateQueueItem(queueId: string, patch: Partial<QueueItem>): void {
    setQueue((current) => current.map((item) => (item.queueId === queueId ? { ...item, ...patch } : item)));
  }

  function removeQueueItem(queueId: string): void {
    setQueue((current) => current.filter((item) => item.queueId !== queueId));
  }

  function exportQueue(): void {
    const blob = new Blob([JSON.stringify(queue, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'readradar-queue.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseQueueJson(String(reader.result));
        if (parsed === null) {
          throw new Error('Invalid queue format.');
        }

        setQueue(parsed);
        setImportMessage(`Imported ${parsed.length} queue items.`);
      } catch (error) {
        setImportMessage(error instanceof Error ? error.message : 'Import failed.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="min-h-screen bg-radar-grid bg-[size:180px_180px] bg-[center_center,0_0,0_0] text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur sm:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,240,200,0.22),transparent_30%),radial-gradient(circle_at_left,rgba(255,143,112,0.18),transparent_35%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
            <div>
              <p className="mb-3 inline-flex rounded-full border border-glow/30 bg-glow/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.3em] text-glow">
                Nightshift build 025
              </p>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                ReadRadar maps your next read before the stack goes stale.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Search Open Library, monitor subject momentum, and keep a disciplined reading queue with progress, notes,
                and exportable history.
              </p>
            </div>
            <div className="grid gap-3 rounded-[1.75rem] border border-white/10 bg-slate-950/40 p-5">
              <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-400">Radar summary</p>
              <StatStrip label="Queued titles" value={String(queue.length)} accent="text-glow" />
              <StatStrip label="Completion rate" value={`${stats.completionRate}%`} accent="text-mint" />
              <StatStrip label="Pages in orbit" value={String(stats.pagesEstimate)} accent="text-gold" />
            </div>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="grid gap-6">
            <Panel
              title="Book search"
              kicker="Debounced Open Library lookup"
              aside={
                <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  {search.loading ? 'Searching...' : `${search.books.length} results`}
                </span>
              }
            >
              <label className="block">
                <span className="mb-2 block text-sm text-slate-400">Search title, author, or keyword</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-base text-white outline-none transition focus:border-glow/60 focus:ring-2 focus:ring-glow/20"
                  placeholder="Try 'Ursula K. Le Guin' or 'climate fiction'"
                />
              </label>
              {search.error ? <ErrorText message={search.error} /> : null}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {search.books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onAdd={() => upsertBook(book)}
                    actionLabel={queue.some((item) => item.id === book.id) ? 'Queued' : 'Add to queue'}
                    disabled={queue.some((item) => item.id === book.id)}
                  />
                ))}
              </div>
            </Panel>

            <Panel title="Trend explorer" kicker="Subject-based discovery pulse">
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((subject) => (
                  <button
                    key={subject.value}
                    type="button"
                    onClick={() => setSelectedSubject(subject.value)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      selectedSubject === subject.value
                        ? 'border-glow bg-glow/15 text-glow'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    {subject.label}
                  </button>
                ))}
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/35 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Active subject</p>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">{featuredSubject.label}</h3>
                    <p className="mt-1 text-sm text-slate-400">{featuredSubject.description}</p>
                  </div>
                  <div className="rounded-2xl border border-mint/20 bg-mint/10 px-3 py-2 text-right text-xs uppercase tracking-[0.2em] text-mint">
                    {subjectLoading ? 'Refreshing radar' : 'Top 10 works'}
                  </div>
                </div>
              </div>
              {subjectError ? <ErrorText message={subjectError} /> : null}
              <div className="grid gap-4 sm:grid-cols-2">
                {subjectBooks.map((book) => (
                  <BookCard
                    key={`${selectedSubject}-${book.id}`}
                    book={book}
                    onAdd={() => upsertBook(book)}
                    actionLabel={queue.some((item) => item.id === book.id) ? 'Queued' : 'Track book'}
                    disabled={queue.some((item) => item.id === book.id)}
                    compact
                  />
                ))}
              </div>
            </Panel>
          </section>

          <section className="grid gap-6">
            <Panel title="Reading queue" kicker="Local-first queue manager">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={exportQueue}
                  className="rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm font-medium text-gold transition hover:bg-gold/15"
                >
                  Export queue JSON
                </button>
                <label className="cursor-pointer rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-medium text-slate-200 transition hover:border-white/30">
                  Import queue JSON
                  <input type="file" accept="application/json" className="hidden" onChange={handleImport} />
                </label>
              </div>
              {importMessage ? <p className="text-sm text-slate-400">{importMessage}</p> : null}
              <div className="grid gap-4">
                {queue.length === 0 ? (
                  <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/30 p-6 text-center text-sm text-slate-400">
                    Your queue is empty. Add books from search results or subject trends.
                  </div>
                ) : (
                  queue.map((item) => (
                    <QueueCard
                      key={item.queueId}
                      item={item}
                      onStatusChange={(status) => updateQueueItem(item.queueId, { status })}
                      onProgressChange={(progress) => updateQueueItem(item.queueId, { progress })}
                      onNotesChange={(notes) => updateQueueItem(item.queueId, { notes })}
                      onRemove={() => removeQueueItem(item.queueId)}
                    />
                  ))
                )}
              </div>
            </Panel>

            <Panel title="Stats panel" kicker="Queue health at a glance">
              <div className="grid gap-4 sm:grid-cols-2">
                <MetricCard label="To read" value={String(stats.toRead)} tone="text-glow" />
                <MetricCard label="Reading" value={String(stats.reading)} tone="text-mint" />
                <MetricCard label="Finished" value={String(stats.finished)} tone="text-coral" />
                <MetricCard label="Pages estimate" value={String(stats.pagesEstimate)} tone="text-gold" />
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-4">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Completion rate</span>
                  <span>{stats.completionRate}%</span>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-glow via-mint to-gold transition-all"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>
              </div>
            </Panel>
          </section>
        </main>
      </div>
    </div>
  );
}

function Panel({
  title,
  kicker,
  aside,
  children,
}: {
  title: string;
  kicker: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-panel backdrop-blur sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{kicker}</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">{title}</h2>
        </div>
        {aside}
      </div>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

function BookCard({
  book,
  onAdd,
  actionLabel,
  disabled,
  compact = false,
}: {
  book: SearchBook;
  onAdd: () => void;
  actionLabel: string;
  disabled: boolean;
  compact?: boolean;
}) {
  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-950/55 transition hover:-translate-y-1 hover:border-glow/40">
      <div className={`grid ${compact ? 'grid-cols-[88px_1fr]' : ''}`}>
        <div className={`${compact ? 'h-full' : 'h-56'} bg-slate-900`}>
          {book.coverUrl ? (
            <img src={book.coverUrl} alt={`Cover for ${book.title}`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle,rgba(143,211,255,0.25),transparent_58%)] p-4 text-center text-xs uppercase tracking-[0.2em] text-slate-400">
              No cover
            </div>
          )}
        </div>
        <div className="grid gap-3 p-4">
          <div>
            <h3 className="font-display text-lg font-bold text-white">{book.title}</h3>
            <p className="mt-1 text-sm text-slate-300">{book.author}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
              {book.year ?? 'Unknown year'} {book.pages ? `• ~${book.pages} pages` : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {book.subjects.slice(0, 2).map((subject) => (
              <span key={subject} className="rounded-full border border-white/10 px-2 py-1 text-xs text-slate-400">
                {subject}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={onAdd}
            disabled={disabled}
            className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
              disabled
                ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                : 'border border-glow/30 bg-glow/10 text-glow hover:bg-glow/15'
            }`}
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </article>
  );
}

function QueueCard({
  item,
  onStatusChange,
  onProgressChange,
  onNotesChange,
  onRemove,
}: {
  item: QueueItem;
  onStatusChange: (status: QueueStatus) => void;
  onProgressChange: (progress: number) => void;
  onNotesChange: (notes: string) => void;
  onRemove: () => void;
}) {
  return (
    <article className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
          <p className="mt-1 text-sm text-slate-300">
            {item.author} {item.year ? `• ${item.year}` : ''}
          </p>
        </div>
        <button type="button" onClick={onRemove} className="text-sm text-slate-500 transition hover:text-coral">
          Remove
        </button>
      </div>
      <div className="mt-4 grid gap-4">
        <label className="grid gap-2 text-sm text-slate-400">
          Status
          <select
            value={item.status}
            onChange={(event) => onStatusChange(event.target.value as QueueStatus)}
            className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none"
          >
            <option value="to-read">{statusLabel('to-read')}</option>
            <option value="reading">{statusLabel('reading')}</option>
            <option value="finished">{statusLabel('finished')}</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm text-slate-400">
          Progress {item.progress}%
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={item.progress}
            onChange={(event) => onProgressChange(Number(event.target.value))}
            className="accent-glow"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-400">
          Notes
          <textarea
            value={item.notes}
            onChange={(event) => onNotesChange(event.target.value)}
            rows={3}
            className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none"
            placeholder="Themes to revisit, pace notes, quote fragments..."
          />
        </label>
      </div>
    </article>
  );
}

function MetricCard({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className={`mt-2 font-display text-3xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

function StatStrip({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <span className="text-sm text-slate-300">{label}</span>
      <span className={`font-display text-2xl font-bold ${accent}`}>{value}</span>
    </div>
  );
}

function ErrorText({ message }: { message: string }) {
  return <p className="rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">{message}</p>;
}

export default App;
