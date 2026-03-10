import type { QueueItem, QueueStatus, SearchBook } from './types';

const STORAGE_KEY = 'readradar.queue.v1';

export function debounceValue<T>(value: T, delay: number): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), delay);
  });
}

export function coverUrlFromId(coverId?: number): string | null {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : null;
}

export function normalizeSearchDoc(doc: Record<string, unknown>): SearchBook | null {
  const key = typeof doc.key === 'string' ? doc.key : null;
  const title = typeof doc.title === 'string' ? doc.title : null;

  if (!key || !title) {
    return null;
  }

  const authors = Array.isArray(doc.author_name) ? doc.author_name.filter((item): item is string => typeof item === 'string') : [];
  const subjects = Array.isArray(doc.subject) ? doc.subject.filter((item): item is string => typeof item === 'string').slice(0, 4) : [];
  const coverId = typeof doc.cover_i === 'number' ? doc.cover_i : undefined;
  const pages = typeof doc.number_of_pages_median === 'number' ? doc.number_of_pages_median : null;
  const year = typeof doc.first_publish_year === 'number' ? doc.first_publish_year : null;

  return {
    id: key.replace('/works/', ''),
    title,
    author: authors[0] ?? 'Unknown author',
    year,
    coverUrl: coverUrlFromId(coverId),
    pages,
    subjects,
  };
}

export function normalizeSubjectWork(work: Record<string, unknown>): SearchBook | null {
  const key = typeof work.key === 'string' ? work.key : null;
  const title = typeof work.title === 'string' ? work.title : null;

  if (!key || !title) {
    return null;
  }

  const authorEntry = Array.isArray(work.authors) ? work.authors[0] : null;
  const authorName =
    authorEntry && typeof authorEntry === 'object' && authorEntry !== null && 'name' in authorEntry && typeof authorEntry.name === 'string'
      ? authorEntry.name
      : 'Unknown author';
  const year = typeof work.first_publish_year === 'number' ? work.first_publish_year : null;
  const coverId = typeof work.cover_id === 'number' ? work.cover_id : undefined;

  return {
    id: key.replace('/works/', ''),
    title,
    author: authorName,
    year,
    coverUrl: coverUrlFromId(coverId),
    pages: null,
    subjects: [],
  };
}

export function loadQueue(): QueueItem[] {
  return parseQueueJson(window.localStorage.getItem(STORAGE_KEY)) ?? [];
}

export function saveQueue(queue: QueueItem[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
}

export function parseQueueJson(raw: string | null): QueueItem[] | null {
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed.every((item) => isQueueItem(item)) ? parsed : null;
  } catch {
    return null;
  }
}

export function makeQueueItem(book: SearchBook): QueueItem {
  return {
    ...book,
    queueId: `${book.id}-${Date.now()}`,
    status: 'to-read',
    progress: 0,
    notes: '',
    addedAt: new Date().toISOString(),
  };
}

export function statusLabel(status: QueueStatus): string {
  switch (status) {
    case 'to-read':
      return 'To read';
    case 'reading':
      return 'Reading';
    case 'finished':
      return 'Finished';
  }
}

function isQueueItem(value: unknown): value is QueueItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.queueId === 'string' &&
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.author === 'string' &&
    (candidate.year === null || typeof candidate.year === 'number') &&
    (candidate.coverUrl === null || typeof candidate.coverUrl === 'string') &&
    (candidate.pages === null || typeof candidate.pages === 'number') &&
    Array.isArray(candidate.subjects) &&
    (candidate.status === 'to-read' || candidate.status === 'reading' || candidate.status === 'finished') &&
    typeof candidate.progress === 'number' &&
    typeof candidate.notes === 'string' &&
    typeof candidate.addedAt === 'string'
  );
}
