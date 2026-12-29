import subjectsData from '../../content/subjects.json';
import type {
  Category,
  Difficulty,
  HydratedCategory,
  HydratedSubject,
  KnowledgeBase,
  Subject,
  Topic,
} from '../types/knowledge';

// Auto-discover every category definition and topic file inside content/subjects/.
// Adding a new subject, category, or topic requires zero changes to app code.
const categoryModules = import.meta.glob<{ default: Category[] }>(
  '../../content/subjects/*/categories.json',
  { eager: true }
);

const topicModules = import.meta.glob<{ default: Topic }>(
  '../../content/subjects/*/*/*.json',
  { eager: true }
);

function extractSubjectFromCategoryPath(filePath: string): string | null {
  const match = filePath.match(/content\/subjects\/([^/]+)\/categories\.json$/);
  return match ? match[1] : null;
}

function buildKnowledgeBase(): KnowledgeBase {
  const rawSubjects = (subjectsData as Subject[]).slice().sort((a, b) => a.order - b.order);

  const categoriesBySubject = new Map<string, Category[]>();
  for (const [path, mod] of Object.entries(categoryModules)) {
    const subjectId = extractSubjectFromCategoryPath(path);
    if (!subjectId) continue;
    const list = Array.isArray(mod.default) ? mod.default : [];
    categoriesBySubject.set(
      subjectId,
      list.slice().sort((a, b) => a.order - b.order)
    );
  }

  const topicsByKey = new Map<string, Topic[]>();
  const allTopicEntries: Array<Topic & { subjectName: string; categoryName: string }> = [];
  const subjectNameMap = new Map<string, string>(rawSubjects.map((s) => [s.id, s.name]));
  const categoryNameMap = new Map<string, string>();

  for (const [subjectId, cats] of categoriesBySubject.entries()) {
    for (const cat of cats) {
      categoryNameMap.set(`${subjectId}/${cat.id}`, cat.name);
    }
  }

  for (const [path, mod] of Object.entries(topicModules)) {
    // Skip any accidental categories.json (glob pattern already excludes it, guard anyway)
    if (path.endsWith('/categories.json')) continue;
    const topic = mod.default;
    if (!topic || !topic.id || !topic.subjectId || !topic.categoryId) continue;

    const key = `${topic.subjectId}/${topic.categoryId}`;
    const bucket = topicsByKey.get(key) ?? [];
    bucket.push(topic);
    topicsByKey.set(key, bucket);

    allTopicEntries.push({
      ...topic,
      subjectName: subjectNameMap.get(topic.subjectId) ?? topic.subjectId,
      categoryName: categoryNameMap.get(key) ?? topic.categoryId,
    });
  }

  // Sort topics inside each category by explicit order, then title
  for (const bucket of topicsByKey.values()) {
    bucket.sort((a, b) => {
      const orderDiff = (a.order ?? 999) - (b.order ?? 999);
      if (orderDiff !== 0) return orderDiff;
      return a.title.localeCompare(b.title);
    });
  }

  const allCategories: Array<HydratedCategory & { subjectName: string }> = [];

  const subjects: HydratedSubject[] = rawSubjects.map((subject) => {
    const rawCats = categoriesBySubject.get(subject.id) ?? [];
    const hydratedCategories: HydratedCategory[] = rawCats.map((cat) => {
      const key = `${subject.id}/${cat.id}`;
      const topics = topicsByKey.get(key) ?? [];
      const hydrated: HydratedCategory = {
        ...cat,
        subjectId: subject.id,
        topics,
      };
      allCategories.push({
        ...hydrated,
        subjectName: subject.name,
      });
      return hydrated;
    });

    const topicCount = hydratedCategories.reduce((sum, cat) => sum + cat.topics.length, 0);

    return {
      ...subject,
      categories: hydratedCategories,
      topicCount,
      categoryCount: hydratedCategories.length,
    };
  });

  const recentTopics = allTopicEntries.slice().sort((a, b) => {
    const dateA = a.updatedDate || a.addedDate || '';
    const dateB = b.updatedDate || b.addedDate || '';
    if (dateB !== dateA) return dateB.localeCompare(dateA);
    return a.title.localeCompare(b.title);
  });

  return {
    subjects,
    allCategories,
    allTopics: allTopicEntries,
    recentTopics,
    totals: {
      subjects: subjects.length,
      categories: allCategories.length,
      topics: allTopicEntries.length,
    },
  };
}

export const knowledgeBase: KnowledgeBase = buildKnowledgeBase();

export function getSubject(subjectId: string): HydratedSubject | undefined {
  return knowledgeBase.subjects.find((s) => s.id === subjectId);
}

export function getCategory(
  subjectId: string,
  categoryId: string
): { subject: HydratedSubject; category: HydratedCategory } | undefined {
  const subject = getSubject(subjectId);
  if (!subject) return undefined;
  const category = subject.categories.find((c) => c.id === categoryId);
  if (!category) return undefined;
  return { subject, category };
}

export function getTopic(
  subjectId: string,
  categoryId: string,
  topicId: string
): {
  subject: HydratedSubject;
  category: HydratedCategory;
  topic: Topic;
  prevTopic: { subjectId: string; categoryId: string; id: string; title: string } | null;
  nextTopic: { subjectId: string; categoryId: string; id: string; title: string } | null;
} | undefined {
  const ctx = getCategory(subjectId, categoryId);
  if (!ctx) return undefined;

  const { subject, category } = ctx;
  const flatTopics = subject.categories.flatMap((cat) =>
    cat.topics.map((t) => ({
      subjectId: subject.id,
      categoryId: cat.id,
      id: t.id,
      title: t.title,
    }))
  );

  const topic = category.topics.find((t) => t.id === topicId);
  if (!topic) return undefined;

  const idx = flatTopics.findIndex((t) => t.categoryId === categoryId && t.id === topicId);

  return {
    subject,
    category,
    topic,
    prevTopic: idx > 0 ? flatTopics[idx - 1] : null,
    nextTopic: idx >= 0 && idx < flatTopics.length - 1 ? flatTopics[idx + 1] : null,
  };
}

export function formatDisplayDate(isoDate?: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function formatDifficulty(
  level?: Difficulty
): { label: string; className: string } | null {
  switch (level) {
    case 'basic':
      return { label: 'Simple', className: 'diff-simple' };
    case 'intermediate':
      return { label: 'Medium', className: 'diff-medium' };
    case 'advanced':
      return { label: 'Hard', className: 'diff-hard' };
    default:
      return null;
  }
}

export function countCodeExamples(topic: Topic): number {
  return topic.sections.reduce(
    (sum, sec) => sum + (sec.codeExamples?.length ?? 0),
    0
  );
}
