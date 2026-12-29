import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, CornerDownLeft, FileText, Layers, Search, X } from 'lucide-react';
import { searchKnowledgeBase, type SearchResultType } from '../lib/search';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUGGESTIONS = ['logic', 'class', 'constraint', 'always_ff', 'virtual', 'mailbox', 'covergroup', 'assert'];

function ResultIcon({ type }: { type: SearchResultType }) {
  switch (type) {
    case 'subject':
      return <BookOpen size={15} strokeWidth={1.8} />;
    case 'chapter':
      return <Layers size={15} strokeWidth={1.8} />;
    default:
      return <FileText size={15} strokeWidth={1.8} />;
  }
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const results = useMemo(() => searchKnowledgeBase(query, 24), [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    const active = listRef.current?.querySelector('.search-result-item.selected');
    if (active instanceof HTMLElement) {
      active.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIdx]);

  if (!isOpen) return null;

  const openResult = (url: string) => {
    onClose();
    navigate(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => (results.length > 0 ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => (results.length > 0 ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault();
      openResult(results[selectedIdx].url);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search knowledge base">
      <div className="search-modal" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="search-modal-input-row">
          <Search size={19} className="search-modal-icon" />
          <input
            ref={inputRef}
            className="search-modal-input"
            type="text"
            placeholder="Search subjects, chapters, topics, rules, or keywords..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search query"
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
              <X size={16} />
            </button>
          )}
          <button type="button" className="search-esc-btn" onClick={onClose}>
            Esc
          </button>
        </div>

        <div ref={listRef} className="search-results-list">
          {!query.trim() ? (
            <div className="search-suggestions">
              <p className="search-suggestions-label">Quick searches</p>
              <div className="search-chip-row">
                {SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="search-suggestion-chip"
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="search-empty">No matches found for &ldquo;{query}&rdquo;.</div>
          ) : (
            results.map((item, idx) => (
              <button
                key={`${item.type}-${item.id}`}
                type="button"
                className={`search-result-item ${idx === selectedIdx ? 'selected' : ''}`}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => openResult(item.url)}
              >
                <span className="search-result-icon">
                  <ResultIcon type={item.type} />
                </span>
                <div className="search-result-content">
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
                </div>
                <span className="search-result-enter" aria-hidden="true">
                  <CornerDownLeft size={14} />
                </span>
              </button>
            ))
          )}
        </div>

        <div className="search-modal-footer">
          <div className="search-footer-hints">
            <span><kbd className="kbd">↑</kbd> <kbd className="kbd">↓</kbd> Navigate</span>
            <span><kbd className="kbd">Enter</kbd> Open</span>
            <span><kbd className="kbd">Esc</kbd> Close</span>
          </div>
          <span>
            {query.trim()
              ? `${results.length} result${results.length === 1 ? '' : 's'}`
              : 'Press / anytime to search'}
          </span>
        </div>
      </div>
    </div>
  );
}
