export type Language = 'tr' | 'en';

export type PageId =
  | 'home'
  | 'services'
  | 'process'
  | 'labs'
  | 'scope'
  | 'philosophy'
  | 'journal'
  | 'contact';

export interface ServiceItem {
  id: string;
  index: string;
  techLabel: string;
  title: string;
  lead: string;
  description: string;
  scenariosTitle: string;
  scenarios: {
    name: string;
    detail: string;
  }[];
  architectureTitle: string;
  architectureNote: string;
  stackTags: string[];
  presetProjectType: string;
}

export interface ProcessStage {
  id: string;
  number: string;
  techLabel: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string[];
  communication: string;
  ownership: string;
  typicalRhythm: string;
}

export interface JournalArticle {
  id: string;
  slug: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  subtitle: string;
  excerpt: string;
  sections: {
    heading?: string;
    paragraphs: string[];
    pullQuote?: string;
  }[];
}

export interface ScopePreset {
  projectType?: string;
  platforms?: string[];
}

export interface ToastMessage {
  id: number;
  title: string;
  description: string;
}
