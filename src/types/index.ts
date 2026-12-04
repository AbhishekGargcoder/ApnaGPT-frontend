export interface Source {
  title: string;
  url: string;
}

export interface Message {
  id?: number;
  content: string;
  role: 'User' | 'Model';
  sources?: Source[];
  followUps?: string[];
  createdAt?: string;
}

export interface Conversation {
  id: string;
  title: string | null;
  slug: string;
  messages?: Message[];
}

export interface ParsedResponse {
  answer: string;
  followUps: string[];
  sources: Source[];
}
