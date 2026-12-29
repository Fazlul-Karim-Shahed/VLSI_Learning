import { knowledgeBase } from './content';

export type SearchResultType = 'subject' | 'chapter' | 'topic';

export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  subtitle: string;
  breadcrumb: string;
  url: string;
  isSample?: boolean;
  score: number;
}

function toPlainSnippet(text: string): string {
  return text.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
}

export function searchKnowledgeBase(rawQuery: string, limit = 16): SearchResult[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  const tokens = query.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const subject of knowledgeBase.subjects) {
    const nameL = subject.name.toLowerCase();
    const descL = subject.description.toLowerCase();
    if (tokens.every((t) => nameL.includes(t) || descL.includes(t))) {
      let score = 40;
      if (nameL === query) score += 60;
      else if (nameL.startsWith(query)) score += 35;
      else if (nameL.includes(query)) score += 20;

      results.push({
        type: 'subject',
        id: subject.id,
        title: subject.name,
        subtitle: `${subject.categoryCount} ${subject.categoryCount === 1 ? 'chapter' : 'chapters'} · ${subject.topicCount} ${subject.topicCount === 1 ? 'topic' : 'topics'}`,
        breadcrumb: 'Subject',
        url: `/subjects/${subject.id}`,
        score,
      });
    }
  }

  for (const cat of knowledgeBase.allCategories) {
    const nameL = cat.name.toLowerCase();
    const descL = cat.description.toLowerCase();
    const subjL = cat.subjectName.toLowerCase();
    if (tokens.every((t) => nameL.includes(t) || descL.includes(t) || subjL.includes(t))) {
      let score = 35;
      if (nameL === query) score += 55;
      else if (nameL.startsWith(query)) score += 30;
      else if (nameL.includes(query)) score += 18;

      results.push({
        type: 'chapter',
        id: `${cat.subjectId}/${cat.id}`,
        title: cat.name,
        subtitle: `${cat.topics.length} ${cat.topics.length === 1 ? 'topic' : 'topics'}`,
        breadcrumb: cat.subjectName,
        url: `/subjects/${cat.subjectId}/${cat.id}`,
        score,
      });
    }
  }

  for (const topic of knowledgeBase.allTopics) {
    const titleL = topic.title.toLowerCase();
    const summaryL = topic.summary.toLowerCase();
    const tagsL = topic.tags.join(' ').toLowerCase();
    const rulesL = topic.keyRules.join(' ').toLowerCase();
    const headingsL = topic.sections.map((s) => s.heading).join(' ').toLowerCase();
    const metaL = `${topic.subjectName} ${topic.categoryName}`.toLowerCase();

    const haystack = `${titleL} ${tagsL} ${summaryL} ${headingsL} ${rulesL} ${metaL}`;
    if (tokens.every((t) => haystack.includes(t))) {
      let score = 50;
      if (titleL === query) score += 80;
      else if (titleL.startsWith(query)) score += 45;
      else if (titleL.includes(query)) score += 30;
      if (tagsL.includes(query)) score += 22;
      if (headingsL.includes(query)) score += 12;
      if (summaryL.includes(query)) score += 8;

      results.push({
        type: 'topic',
        id: `${topic.subjectId}/${topic.categoryId}/${topic.id}`,
        title: topic.title,
        subtitle: toPlainSnippet(topic.summary),
        breadcrumb: `${topic.subjectName} › ${topic.categoryName}`,
        url: `/subjects/${topic.subjectId}/${topic.categoryId}/${topic.id}`,
        isSample: topic.isSample,
        score,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}
