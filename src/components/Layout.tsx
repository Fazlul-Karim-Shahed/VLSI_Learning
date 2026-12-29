import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { BookMarked, Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { knowledgeBase } from '../lib/content';
import { SearchModal } from './SearchModal';

export function Layout() {
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const { totals } = knowledgeBase;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-link" aria-label="VLSI Notes Home">
            <span className="brand-mark">
              <BookMarked size={15} strokeWidth={2} />
            </span>
            <span className="brand-text">VLSI Notes</span>
          </Link>

          <div className="header-actions">
            <button
              type="button"
              className="header-search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
            >
              <Search size={14} strokeWidth={2} />
              <span className="header-search-label">Search notes...</span>
              <kbd className="kbd">⌘K</kbd>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={17} strokeWidth={1.8} /> : <Sun size={17} strokeWidth={1.8} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            {totals.subjects} {totals.subjects === 1 ? 'subject' : 'subjects'} ·{' '}
            {totals.categories} {totals.categories === 1 ? 'chapter' : 'chapters'} ·{' '}
            {totals.topics} {totals.topics === 1 ? 'topic' : 'topics'}
          </span>
          <span>
            Press <kbd className="kbd">/</kbd> or <kbd className="kbd">⌘K</kbd> to search
          </span>
        </div>
      </footer>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
