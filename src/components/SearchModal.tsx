import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { searchKnowledgeBase } from '../lib/search';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const results = useMemo(() => searchKnowledgeBase(query, 16), [query]);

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
          <Search size={17} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            className="search-modal-input"
            type="text"
            placeholder="Search subjects, chapters, topics, or keywords..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search query"
          />
          {query && (
            <button
              type="button"
              className="inline-search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
          <button type="button" className="kbd" style={{ cursor: 'pointer' }} onClick={onClose}>
            Esc
          </button>
        </div>

        <div className="search-results-list">
          {!query.trim() ? (
            <div className="search-empty">
              Try searching for <code>logic</code>, <code>class</code>, <code>inheritance</code>, or <code>always_ff</code>.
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
              </button>
            ))
          )}
        </div>

        <div className="search-modal-footer">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>{results.length > 0 ? `${results.length} result${results.length === 1 ? '' : 's'}` : ''}</span>
        </div>
      </div>
    </div>
  );
}
