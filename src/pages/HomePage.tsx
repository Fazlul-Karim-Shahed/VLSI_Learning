import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { knowledgeBase } from '../lib/content';
import { searchKnowledgeBase } from '../lib/search';
import { SubjectIcon } from '../components/SubjectIcon';

export function HomePage() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchKnowledgeBase(query, 10), [query]);
  const showDropdown = focused && query.trim().length > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => (results.length > 0 ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => (results.length > 0 ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault();
      navigate(results[selectedIdx].url);
    } else if (e.key === 'Escape') {
      setFocused(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="container container-wide">
      <section className="home-hero">
        <h1 className="home-title">Technical Knowledge Base</h1>
        <p className="home-subtitle">
          VLSI, RTL Design, SystemVerilog, Design Verification &amp; FPGA.
        </p>

        <div className="inline-search-wrap">
          <div className="inline-search-box">
            <Search size={16} className="inline-search-icon" />
            <input
              ref={inputRef}
              type="text"
              className="inline-search-input"
              placeholder="Search subjects, chapters, or topics (e.g. logic, class, blocking)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIdx(0);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 140)}
              onKeyDown={handleKeyDown}
              aria-label="Search knowledge base"
            />
            {query && (
              <button
                type="button"
                className="inline-search-clear"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {showDropdown && (
            <div className="inline-search-dropdown" role="listbox">
              {results.length === 0 ? (
                <div className="search-empty">No matches for &ldquo;{query}&rdquo;.</div>
              ) : (
                results.map((item, idx) => (
                  <Link
                    key={`${item.type}-${item.id}`}
                    to={item.url}
                    className={`search-result-item ${idx === selectedIdx ? 'selected' : ''}`}
                    onMouseEnter={() => setSelectedIdx(idx)}
                  >
                    <div className="search-result-top">
                      <span className="search-result-title">
                        {item.title}
                        {item.isSample && <span className="badge badge-sample">Sample</span>}
                      </span>
                      <span className="search-result-meta">
                        <span className="search-result-breadcrumb">{item.breadcrumb}</span>
                        <span className="badge badge-type">{item.type}</span>
                      </span>
                    </div>
                    <span className="search-result-sub">{item.subtitle}</span>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      <section className="section-block" aria-labelledby="subjects-heading">
        <div className="section-header-row">
          <h2 id="subjects-heading" className="section-label">
            Subjects
          </h2>
          <span className="section-meta">{knowledgeBase.totals.subjects} total</span>
        </div>

        <div className="subjects-grid">
          {knowledgeBase.subjects.map((subject) => (
            <Link key={subject.id} to={`/subjects/${subject.id}`} className="subject-card">
              <div className="subject-card-top">
                <span className="subject-icon-box">
                  <SubjectIcon name={subject.icon} size={18} />
                </span>
                <ArrowRight size={15} className="subject-card-arrow" />
              </div>
              <h3 className="subject-card-title">{subject.name}</h3>
              <p className="subject-card-desc">{subject.description}</p>
              <div className="subject-card-footer">
                <span>
                  {subject.topicCount} {subject.topicCount === 1 ? 'topic' : 'topics'}
                </span>
                <span>·</span>
                <span>
                  {subject.categoryCount} {subject.categoryCount === 1 ? 'chapter' : 'chapters'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
