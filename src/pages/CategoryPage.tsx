import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, Code2, PenLine } from 'lucide-react';
import {
  countCodeExamples,
  formatDifficulty,
  formatDisplayDate,
  getCategory,
} from '../lib/content';
import { RichText } from '../components/RichText';
import type { Difficulty } from '../types/knowledge';

export function CategoryPage() {
  const { subjectId, categoryId } = useParams<{ subjectId: string; categoryId: string }>();
  const [filter, setFilter] = useState<'all' | Difficulty>('all');
  const ctx = subjectId && categoryId ? getCategory(subjectId, categoryId) : undefined;

  if (!ctx) {
    return (
      <div className="container not-found">
        <h1 className="not-found-title">Chapter not found</h1>
        <p className="page-description" style={{ margin: '0 auto' }}>
          The requested chapter does not exist.
        </p>
        <Link to="/" className="not-found-link">
          <ArrowLeft size={16} /> Back to Library
        </Link>
      </div>
    );
  }

  const { subject, category } = ctx;
  const catIndex = subject.categories.findIndex((c) => c.id === category.id);
  const prevCat = catIndex > 0 ? subject.categories[catIndex - 1] : null;
  const nextCat = catIndex >= 0 && catIndex < subject.categories.length - 1 ? subject.categories[catIndex + 1] : null;

  const presentLevels = Array.from(
    new Set(category.topics.map((t) => t.difficulty).filter((d): d is Difficulty => Boolean(d)))
  );
  const showFilter = presentLevels.length > 1;

  const visibleTopics =
    filter === 'all' || !showFilter
      ? category.topics
      : category.topics.filter((t) => t.difficulty === filter);

  const totalExamples = category.topics.reduce((sum, t) => sum + countCodeExamples(t), 0);

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Library</Link>
        <ChevronRight size={13} className="breadcrumb-sep" />
        <Link to={`/subjects/${subject.id}`}>{subject.name}</Link>
        <ChevronRight size={13} className="breadcrumb-sep" />
        <span className="breadcrumb-current">{category.name}</span>
      </nav>

      <header className="chapter-hero">
        <div className="chapter-hero-main">
          <h1 className="page-title" style={{ marginBottom: 10 }}>
            {category.name}
          </h1>
          <p className="page-description" style={{ marginBottom: 0 }}>
            {category.description}
          </p>
        </div>

        <div className="chapter-hero-stats">
          <span>
            <strong>{category.topics.length}</strong>{' '}
            {category.topics.length === 1 ? 'topic' : 'topics'}
          </span>
          {totalExamples > 0 && (
            <>
              <span className="stat-dot">·</span>
              <span>
                <strong>{totalExamples}</strong> code{' '}
                {totalExamples === 1 ? 'example' : 'examples'}
              </span>
            </>
          )}
        </div>
      </header>

      {showFilter && (
        <div className="chapter-filter-bar" role="group" aria-label="Filter topics by difficulty">
          <button
            type="button"
            className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({category.topics.length})
          </button>
          {(['basic', 'intermediate', 'advanced'] as Difficulty[])
            .filter((lvl) => presentLevels.includes(lvl))
            .map((lvl) => {
              const meta = formatDifficulty(lvl);
              const count = category.topics.filter((t) => t.difficulty === lvl).length;
              return (
                <button
                  key={lvl}
                  type="button"
                  className={`filter-pill ${filter === lvl ? 'active' : ''}`}
                  onClick={() => setFilter(lvl)}
                >
                  {meta?.label} ({count})
                </button>
              );
            })}
        </div>
      )}

      {category.topics.length === 0 ? (
        <div className="chapter-empty-card">
          No topics in this chapter yet. Provide an article URL to add concise revision notes here.
        </div>
      ) : (
        <div className="chapter-topics-stack">
          {visibleTopics.map((topic) => {
            const index = category.topics.findIndex((t) => t.id === topic.id) + 1;
            const num = String(index).padStart(2, '0');
            const diff = formatDifficulty(topic.difficulty);
            const exampleCount = countCodeExamples(topic);

            return (
              <Link
                key={topic.id}
                to={`/subjects/${subject.id}/${category.id}/${topic.id}`}
                className="chapter-topic-card"
              >
                <div className="chapter-card-header">
                  <div className="chapter-card-heading">
                    <span className="chapter-topic-num">{num}</span>
                    <h2 className="chapter-card-title">{topic.title}</h2>
                    {topic.isSample && <span className="badge badge-sample">Sample</span>}
                  </div>

                  <div className="chapter-card-meta">
                    {diff && (
                      <span className={`topic-diff-pill ${diff.className}`}>
                        {diff.label}
                      </span>
                    )}
                    {exampleCount > 0 && (
                      <span className="chapter-meta-item">
                        <Code2 size={13} />
                        {exampleCount} {exampleCount === 1 ? 'example' : 'examples'}
                      </span>
                    )}
                    {topic.practiceQuestion && (
                      <span className="chapter-meta-item" title="Includes Practice Question">
                        <PenLine size={12} />
                        Practice
                      </span>
                    )}
                    <span className="topic-date-text">
                      {formatDisplayDate(topic.updatedDate || topic.addedDate)}
                    </span>
                    <ArrowRight size={15} className="chapter-card-arrow" />
                  </div>
                </div>

                <p className="chapter-card-summary">
                  <RichText text={topic.summary} />
                </p>
              </Link>
            );
          })}
        </div>
      )}

      {(prevCat || nextCat) && (
        <nav className="pager-nav" aria-label="Adjacent chapters">
          {prevCat ? (
            <Link to={`/subjects/${subject.id}/${prevCat.id}`} className="pager-link">
              <span className="pager-label">
                <ArrowLeft size={12} /> Previous chapter
              </span>
              <span className="pager-title">{prevCat.name}</span>
            </Link>
          ) : (
            <div />
          )}
          {nextCat ? (
            <Link to={`/subjects/${subject.id}/${nextCat.id}`} className="pager-link next">
              <span className="pager-label">
                Next chapter <ArrowRight size={12} />
              </span>
              <span className="pager-title">{nextCat.name}</span>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      )}
    </div>
  );
}
