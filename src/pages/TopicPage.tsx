import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Info,
  Lightbulb,
  Menu,
  PenLine,
  RotateCcw,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import { formatDisplayDate, getTopic, slugifyHeading } from '../lib/content';
import { CodeBlock } from '../components/CodeBlock';
import { RichText } from '../components/RichText';
import { SubjectIcon } from '../components/SubjectIcon';
import type { Callout, PracticeQuestion, TopicSection } from '../types/knowledge';

function SectionContent({ section }: { section: TopicSection }) {
  return (
    <>
      {section.summary && (
        <p className="article-text">
          <RichText text={section.summary} />
        </p>
      )}

      {section.bullets && section.bullets.length > 0 && (
        <ul className="article-list">
          {section.bullets.map((item, bIdx) => (
            <li key={bIdx}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      )}

      {section.table && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {section.table.headers.map((h, hIdx) => (
                  <th key={hIdx}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section.codeExamples &&
        section.codeExamples.map((example, cIdx) => (
          <CodeBlock key={cIdx} example={example} />
        ))}

      {section.callout && (
        <div className={`callout callout-${section.callout.type}`}>
          <div className="callout-title">
            <CalloutIcon type={section.callout.type} />
            <span>{section.callout.title || section.callout.type}</span>
          </div>
          <div>
            <RichText text={section.callout.content} />
          </div>
        </div>
      )}
    </>
  );
}

function InterviewQuestionItem({
  section,
  index,
  id,
}: {
  section: TopicSection;
  index: number;
  id: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const num = String(index + 1).padStart(2, '0');

  return (
    <div id={id} className={`iq-card ${isOpen ? 'open' : ''}`}>
      <button
        type="button"
        className="iq-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <ChevronRight
          size={16}
          className={`code-chevron iq-chevron ${isOpen ? 'rotated' : ''}`}
        />
        <span className="iq-num">{num}</span>
        <span className="iq-question">{section.heading}</span>
        {isOpen && <span className="iq-toggle-hint">Hide</span>}
      </button>

      <div
        className={`collapsible-panel ${isOpen ? 'open' : ''}`}
        aria-hidden={!isOpen}
      >
        <div className="collapsible-inner">
          <div className="iq-answer">
            <SectionContent section={section} />
          </div>
        </div>
      </div>
    </div>
  );
}

function parseInterviewNote(note: string): { question: string; answer: string } | null {
  const dashIdx = note.indexOf(' — ');
  if (dashIdx !== -1) {
    const question = note.slice(0, dashIdx).trim();
    const answer = note.slice(dashIdx + 3).trim();
    if (question && answer && question.endsWith('?')) {
      return { question, answer };
    }
  }
  const qIdx = note.indexOf('? ');
  if (qIdx !== -1) {
    const question = note.slice(0, qIdx + 1).trim();
    const answer = note.slice(qIdx + 2).trim();
    if (question && answer) {
      return { question, answer };
    }
  }
  return null;
}

function InterviewNoteCard({
  question,
  answer,
  index,
}: {
  question: string;
  answer: string;
  index: number;
}) {
  const [flipped, setFlipped] = useState(false);
  const num = String(index + 1).padStart(2, '0');

  return (
    <button
      type="button"
      className={`inote-card ${flipped ? 'flipped' : ''}`}
      onClick={() => setFlipped((prev) => !prev)}
      aria-pressed={flipped}
      aria-label={flipped ? `Show question ${num}` : `Reveal answer for question ${num}`}
    >
      <span className="inote-card-inner">
        <span className="inote-face inote-face--front" aria-hidden={flipped}>
          <span className="inote-face-top">
            <span className="inote-num">Q{num}</span>
            <span className="inote-hint">
              <RotateCw size={12} />
              <span>Flip</span>
            </span>
          </span>
          <span className="inote-question">
            <RichText text={question} />
          </span>
        </span>

        <span className="inote-face inote-face--back" aria-hidden={!flipped}>
          <span className="inote-face-top">
            <span className="inote-answer-label">Answer · Q{num}</span>
            <span className="inote-hint">
              <RotateCcw size={12} />
              <span>Question</span>
            </span>
          </span>
          <span className="inote-answer">
            <RichText text={answer} />
          </span>
        </span>
      </span>
    </button>
  );
}

function InterviewNotesSection({
  notes,
  topicKey,
}: {
  notes: string[];
  topicKey: string;
}) {
  const qaCards: Array<{ question: string; answer: string }> = [];
  const plainNotes: string[] = [];

  for (const note of notes) {
    const parsed = parseInterviewNote(note);
    if (parsed) {
      qaCards.push(parsed);
    } else {
      plainNotes.push(note);
    }
  }

  return (
    <section id="interview-notes" className="article-block">
      <div className="inote-header">
        <div className="inote-heading">
          <Sparkles size={14} />
          <span>Interview Notes</span>
        </div>
        {qaCards.length > 0 && (
          <span className="inote-meta">
            {qaCards.length} {qaCards.length === 1 ? 'card' : 'cards'} · click to flip
          </span>
        )}
      </div>

      {qaCards.length > 0 && (
        <div className="inote-grid">
          {qaCards.map((card, idx) => (
            <InterviewNoteCard
              key={`${topicKey}-qa-${idx}`}
              question={card.question}
              answer={card.answer}
              index={idx}
            />
          ))}
        </div>
      )}

      {plainNotes.length > 0 && (
        <div className={`callout callout-interview ${qaCards.length > 0 ? 'inote-plain-callout' : ''}`}>
          {qaCards.length > 0 && (
            <div className="callout-title">
              <Sparkles size={14} />
              <span>Quick Takeaways</span>
            </div>
          )}
          <ul className="callout-list">
            {plainNotes.map((note, idx) => (
              <li key={idx}>
                <RichText text={note} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function PracticeQuestionSection({ practice }: { practice: PracticeQuestion }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section id="practice-question" className="article-block">
      <div className="practice-box">
        <button
          type="button"
          className="practice-toggle"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
        >
          <ChevronRight
            size={15}
            className={`code-chevron ${isOpen ? 'rotated' : ''}`}
          />
          <PenLine size={14} className="practice-icon" />
          <span className="practice-title">{practice.title || 'Practice Question'}</span>
          {isOpen && <span className="practice-toggle-hint">Hide</span>}
        </button>

        <div
          className={`collapsible-panel ${isOpen ? 'open' : ''}`}
          aria-hidden={!isOpen}
        >
          <div className="collapsible-inner">
            <div className="practice-body">
              <p className="practice-text">
                <RichText text={practice.question} />
              </p>
              {practice.tasks && practice.tasks.length > 0 && (
                <ul className="practice-tasks">
                  {practice.tasks.map((task, idx) => (
                    <li key={idx}>
                      <RichText text={task} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function getSidebarLabel(topicTitle: string, subjectName: string): string {
  const prefix = `${subjectName} `;
  if (topicTitle.toLowerCase().startsWith(prefix.toLowerCase())) {
    return topicTitle.slice(prefix.length);
  }
  return topicTitle;
}

function CalloutIcon({ type }: { type: Callout['type'] }) {
  switch (type) {
    case 'interview':
      return <Sparkles size={14} />;
    case 'warning':
      return <AlertTriangle size={14} />;
    case 'tip':
      return <Lightbulb size={14} />;
    default:
      return <Info size={14} />;
  }
}

export function TopicPage() {
  const { subjectId, categoryId, topicId } = useParams<{
    subjectId: string;
    categoryId: string;
    topicId: string;
  }>();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;
    const activeLink = sidebar.querySelector<HTMLElement>('.sidebar-topic-link.active');
    if (!activeLink) return;

    const sidebarRect = sidebar.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const isAbove = linkRect.top < sidebarRect.top + 40;
    const isBelow = linkRect.bottom > sidebarRect.bottom - 40;

    if (isAbove || isBelow) {
      const targetTop =
        sidebar.scrollTop +
        (linkRect.top - sidebarRect.top) -
        sidebar.clientHeight / 2 +
        linkRect.height / 2;
      sidebar.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }
  }, [subjectId, categoryId, topicId, sidebarOpen]);

  const ctx =
    subjectId && categoryId && topicId
      ? getTopic(subjectId, categoryId, topicId)
      : undefined;

  if (!ctx) {
    return (
      <div className="container not-found">
        <h1 className="not-found-title">Topic not found</h1>
        <p className="page-description" style={{ margin: '0 auto' }}>
          This topic does not exist or may have been moved.
        </p>
        <Link to="/" className="not-found-link">
          <ArrowLeft size={16} /> Back to Library
        </Link>
      </div>
    );
  }

  const { subject, category, topic, prevTopic, nextTopic } = ctx;
  const isChapterSummary = topic.id.endsWith('-chapter-summary');
  const isInterviewQuestions =
    (category.id === 'interview-questions' || category.id === 'personal-qa-notes') &&
    !isChapterSummary;

  return (
    <div className="reader-layout">
      <aside
        ref={sidebarRef}
        className={`reader-sidebar ${sidebarOpen ? 'open' : ''}`}
        aria-label="Subject navigation"
      >
        <Link to={`/subjects/${subject.id}`} className="sidebar-subject-link">
          <SubjectIcon name={subject.icon} size={16} />
          <span>{subject.name}</span>
        </Link>

        {subject.categories.map((cat) => (
          <div key={cat.id} className="sidebar-group">
            <Link
              to={`/subjects/${subject.id}/${cat.id}`}
              className={`sidebar-category-link ${cat.id === category.id ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span>{cat.name}</span>
              <span>{cat.topics.length}</span>
            </Link>
            {cat.topics.length === 0 ? (
              <div className="sidebar-empty">Empty</div>
            ) : (
              <ul className="sidebar-topic-list">
                {cat.topics.map((t, idx) => {
                  const isActive = cat.id === category.id && t.id === topic.id;
                  const shortLabel = getSidebarLabel(t.title, subject.name);
                  const num = String(idx + 1).padStart(2, '0');
                  return (
                    <li key={t.id}>
                      <Link
                        to={`/subjects/${subject.id}/${cat.id}/${t.id}`}
                        className={`sidebar-topic-link ${isActive ? 'active' : ''}`}
                        title={t.title}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <span className="sidebar-topic-num">{num}</span>
                        <span className="sidebar-topic-text">{shortLabel}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </aside>

      <article className="reader-article">
        <button
          type="button"
          className="mobile-sidebar-toggle"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X size={15} /> : <Menu size={15} />}
          <span>{sidebarOpen ? 'Hide topics' : `Browse ${subject.name}`}</span>
        </button>

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Library</Link>
          <ChevronRight size={13} className="breadcrumb-sep" />
          <Link to={`/subjects/${subject.id}`}>{subject.name}</Link>
          <ChevronRight size={13} className="breadcrumb-sep" />
          <Link to={`/subjects/${subject.id}/${category.id}`}>{category.name}</Link>
          <ChevronRight size={13} className="breadcrumb-sep" />
          <span className="breadcrumb-current">{topic.title}</span>
        </nav>

        <header className="article-header">
          <h1 className="article-title">{topic.title}</h1>
          <div className="article-meta-row">
            {topic.isSample && <span className="badge badge-sample">Sample Topic</span>}
            {topic.difficulty && <span className="badge badge-difficulty">{topic.difficulty}</span>}
            <span>
              {topic.updatedDate
                ? `Updated ${formatDisplayDate(topic.updatedDate)}`
                : `Added ${formatDisplayDate(topic.addedDate)}`}
            </span>
          </div>
        </header>

        <p className="article-lead">
          <RichText text={topic.summary} />
        </p>

        {topic.keyRules.length > 0 && (
          <section id="key-rules" className="article-block">
            <h2 className="article-h2">Essential Rules &amp; Characteristics</h2>
            <ul className="article-list">
              {topic.keyRules.map((rule, idx) => (
                <li key={idx}>
                  <RichText text={rule} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {topic.usage && (
          <div className="usage-box">
            <span className="usage-label">Use when:</span>
            <span>
              <RichText text={topic.usage} />
            </span>
          </div>
        )}

        {isInterviewQuestions ? (
          <section id="interview-questions-list" className="article-block">
            <div className="iq-list">
              {topic.sections.map((section, idx) => {
                const secId = section.id || slugifyHeading(section.heading) || `section-${idx}`;
                return (
                  <InterviewQuestionItem
                    key={`${subject.id}/${category.id}/${topic.id}/${secId}`}
                    id={secId}
                    section={section}
                    index={idx}
                  />
                );
              })}
            </div>
          </section>
        ) : (
          topic.sections.map((section, idx) => {
            const secId = section.id || slugifyHeading(section.heading) || `section-${idx}`;
            return (
              <section key={secId} id={secId} className="article-block">
                <h2 className="article-h2">{section.heading}</h2>
                <SectionContent section={section} />
              </section>
            );
          })
        )}

        {topic.differences && (
          <section id="differences" className="article-block">
            <h2 className="article-h2">{topic.differences.title || 'Key Differences'}</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {topic.differences.headers.map((h, hIdx) => (
                      <th key={hIdx}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {topic.differences.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx}>
                          <RichText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {topic.commonMistakes && topic.commonMistakes.length > 0 && (
          <section id="common-mistakes" className="article-block">
            <div className="callout callout-warning">
              <div className="callout-title">
                <AlertTriangle size={14} />
                <span>Common Mistakes</span>
              </div>
              <ul className="callout-list">
                {topic.commonMistakes.map((mistake, idx) => (
                  <li key={idx}>
                    <RichText text={mistake} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {topic.interviewNotes && topic.interviewNotes.length > 0 && (
          <InterviewNotesSection
            notes={topic.interviewNotes}
            topicKey={`${subject.id}/${category.id}/${topic.id}`}
          />
        )}

        {topic.practiceQuestion && (
          <PracticeQuestionSection
            key={`${subject.id}/${category.id}/${topic.id}`}
            practice={topic.practiceQuestion}
          />
        )}

        <section id="sources" className="article-block">
          <div className="sources-box">
            <h3 className="sources-heading">Original Source</h3>
            {topic.sources.length > 0 ? (
              topic.sources.map((src, idx) => (
                <div key={idx} className="source-item">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="source-link"
                  >
                    <span>{src.title}</span>
                    <ExternalLink size={13} />
                  </a>
                  <span className="source-meta">
                    {[src.site, src.accessedAt ? `Accessed ${formatDisplayDate(src.accessedAt)}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
              ))
            ) : (
              <div className="source-meta">
                {topic.isSample
                  ? 'Sample demonstration topic created to preview structure and formatting. Replace or extend by providing a real source URL.'
                  : 'No external source link recorded.'}
              </div>
            )}
          </div>
        </section>

        {topic.tags.length > 0 && (
          <div className="tag-row" aria-label="Topic tags">
            {topic.tags.map((tag) => (
              <span key={tag} className="tag-chip">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {(prevTopic || nextTopic) && (
          <nav className="pager-nav" aria-label="Adjacent topics">
            {prevTopic ? (
              <Link
                to={`/subjects/${prevTopic.subjectId}/${prevTopic.categoryId}/${prevTopic.id}`}
                className="pager-link"
              >
                <span className="pager-label">
                  <ArrowLeft size={12} /> Previous
                </span>
                <span className="pager-title">{prevTopic.title}</span>
              </Link>
            ) : (
              <div />
            )}
            {nextTopic ? (
              <Link
                to={`/subjects/${nextTopic.subjectId}/${nextTopic.categoryId}/${nextTopic.id}`}
                className="pager-link next"
              >
                <span className="pager-label">
                  Next <ArrowRight size={12} />
                </span>
                <span className="pager-title">{nextTopic.title}</span>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        )}
      </article>
    </div>
  );
}
