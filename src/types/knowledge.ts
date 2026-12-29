export type Difficulty = 'basic' | 'intermediate' | 'advanced';

export interface Subject {
  id: string;
  name: string;
  shortName?: string;
  description: string;
  icon: string;
  order: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  order: number;
}

export interface CodeExample {
  title?: string;
  language: string;
  code: string;
  explanation: string;
  output?: string;
}

export interface DataTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface Callout {
  type: 'tip' | 'warning' | 'interview' | 'note';
  title?: string;
  content: string;
}

export interface TopicSection {
  id?: string;
  heading: string;
  summary?: string;
  bullets?: string[];
  codeExamples?: CodeExample[];
  table?: DataTable;
  callout?: Callout;
}

export interface SourceRef {
  title: string;
  url: string;
  site?: string;
  accessedAt?: string;
}

export interface PracticeQuestion {
  title?: string;
  question: string;
  tasks?: string[];
}

export interface Topic {
  id: string;
  subjectId: string;
  categoryId: string;
  title: string;
  shortTitle?: string;
  summary: string;
  difficulty?: Difficulty;
  tags: string[];
  addedDate: string;
  updatedDate?: string;
  order?: number;
  isSample?: boolean;
  keyRules: string[];
  usage?: string;
  sections: TopicSection[];
  differences?: DataTable;
  commonMistakes?: string[];
  interviewNotes?: string[];
  practiceQuestion?: PracticeQuestion;
  sources: SourceRef[];
}

export interface HydratedCategory extends Category {
  subjectId: string;
  topics: Topic[];
}

export interface HydratedSubject extends Subject {
  categories: HydratedCategory[];
  topicCount: number;
  categoryCount: number;
}

export interface KnowledgeBase {
  subjects: HydratedSubject[];
  allCategories: Array<HydratedCategory & { subjectName: string }>;
  allTopics: Array<Topic & { subjectName: string; categoryName: string }>;
  recentTopics: Array<Topic & { subjectName: string; categoryName: string }>;
  totals: {
    subjects: number;
    categories: number;
    topics: number;
  };
}
