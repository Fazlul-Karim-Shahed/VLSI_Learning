import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { formatDifficulty, getSubject } from '../lib/content';
import { SubjectIcon } from '../components/SubjectIcon';

export function SubjectPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const subject = subjectId ? getSubject(subjectId) : undefined;
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});

  if (!subject) {
    return (
      <div className="container not-found">
        <h1 className="not-found-title">Subject not found</h1>
        <p className="page-description" style={{ margin: '0 auto' }}>
          The requested subject does not exist in this knowledge base.
        </p>
        <Link to="/" className="not-found-link">
          <ArrowLeft size={16} /> Back to Library
        </Link>
      </div>
    );
  }

  const toggleChapter = (chapterId: string) => {
    setOpenChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const openAndJump = (chapterId: string) => {
    setOpenChapters((prev) => ({
      ...prev,
      [chapterId]: true,
    }));
  };

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Library</Link>
        <ChevronRight size={13} className="breadcrumb-sep" />
        <span className="breadcrumb-current">{subject.name}</span>
      </nav>

      <header className="page-header">
        <div className="page-title-row">
          <span className="subject-icon-box">
            <SubjectIcon name={subject.icon} size={19} />
          </span>
          <h1 className="page-title">{subject.name}</h1>
        </div>
        <p className="page-description">{subject.description}</p>
        <div className="page-stats">
          <span>
            {subject.categoryCount} {subject.categoryCount === 1 ? 'chapter' : 'chapters'}
          </span>
          <span>·</span>
          <span>
            {subject.topicCount} {subject.topicCount === 1 ? 'topic' : 'topics'}
          </span>
        </div>
      </header>

      {subject.categories.length > 0 && (
        <div className="category-pills" aria-label="Jump to chapter">
          {subject.categories.map((cat) => (
            <a
              key={cat.id}
              href={`#cat-${cat.id}`}
              className="category-pill"
              onClick={() => openAndJump(cat.id)}
            >
              <span>{cat.name}</span>
              <span className="category-pill-count">{cat.topics.length}</span>
            </a>
          ))}
        </div>
      )}

      {subject.categories.length === 0 ? (
        <div className="chapter-accordion-card">
          <div className="empty-state">
            No chapters created under {subject.name} yet. They will appear automatically when new articles are added.
          </div>
        </div>
      ) : (
        <div className="chapter-accordion-list">
          {subject.categories.map((chapter) => {
            const isOpen = Boolean(openChapters[chapter.id]);
            return (
              <section
                key={chapter.id}
                id={`cat-${chapter.id}`}
                className={`chapter-accordion-card ${isOpen ? 'open' : ''}`}
              >
                <div className="chapter-accordion-row">
                  <button
                    type="button"
                    className="chapter-accordion-toggle"
                    onClick={() => toggleChapter(chapter.id)}
                    aria-expanded={isOpen}
                    aria-controls={`chapter-panel-${chapter.id}`}
                  >
                    <ChevronRight
                      size={16}
                      className={`chapter-chevron ${isOpen ? 'rotated' : ''}`}
                    />
                    <span className="chapter-accordion-title">{chapter.name}</span>
                    <span className="badge badge-difficulty" style={{ textTransform: 'none' }}>
                      {chapter.topics.length} {chapter.topics.length === 1 ? 'topic' : 'topics'}
                    </span>
                  </button>

                  <Link
                    to={`/subjects/${subject.id}/${chapter.id}`}
                    className="chapter-view-link"
                  >
                    View chapter <ChevronRight size={14} />
                  </Link>
                </div>

                {isOpen && (
                  <div
                    id={`chapter-panel-${chapter.id}`}
                    className="chapter-accordion-panel"
                  >
                    {chapter.topics.length === 0 ? (
                      <div className="chapter-empty">No topics yet — ready for future articles.</div>
                    ) : (
                      <div className="topic-chip-list">
                        {chapter.topics.map((topic) => {
                          const diff = formatDifficulty(topic.difficulty);
                          return (
                            <Link
                              key={topic.id}
                              to={`/subjects/${subject.id}/${chapter.id}/${topic.id}`}
                              className="topic-btn-chip"
                            >
                              <span className="topic-btn-title">{topic.title}</span>
                              {diff && (
                                <span className={`topic-diff-pill ${diff.className}`}>
                                  {diff.label}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
