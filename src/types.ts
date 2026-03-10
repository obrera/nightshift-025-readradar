export type QueueStatus = 'to-read' | 'reading' | 'finished';

export interface SearchBook {
  id: string;
  title: string;
  author: string;
  year: number | null;
  coverUrl: string | null;
  pages: number | null;
  subjects: string[];
}

export interface QueueItem extends SearchBook {
  queueId: string;
  status: QueueStatus;
  progress: number;
  notes: string;
  addedAt: string;
}

export interface SubjectOption {
  label: string;
  value: string;
  description: string;
}
