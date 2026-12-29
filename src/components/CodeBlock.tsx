import { useMemo, useState } from 'react';
import { Check, ChevronRight, Copy } from 'lucide-react';
import { tokenizeCode } from '../lib/highlight';
import type { CodeExample } from '../types/knowledge';
import { RichText } from './RichText';

interface CodeBlockProps {
  example: CodeExample;
}

export function CodeBlock({ example }: CodeBlockProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const tokens = useMemo(
    () => tokenizeCode(example.code, example.language),
    [example.code, example.language]
  );

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(example.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  return (
    <div className={`code-example-wrap ${isOpen ? 'open' : 'collapsed'}`}>
      <div className="code-header">
        <button
          type="button"
          className="code-toggle-btn"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
        >
          <ChevronRight
            size={14}
            className={`code-chevron ${isOpen ? 'rotated' : ''}`}
          />
          <span className="code-lang">{example.language}</span>
          {example.title && <span className="code-title">· {example.title}</span>}
          {isOpen && <span className="code-toggle-hint">Hide</span>}
        </button>

        {isOpen && (
          <button
            type="button"
            className="copy-btn"
            onClick={handleCopy}
            aria-label="Copy code"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>

      <div
        className={`collapsible-panel ${isOpen ? 'open' : ''}`}
        aria-hidden={!isOpen}
      >
        <div className="collapsible-inner">
          <div className="code-body">
            <pre className="code-pre">
              <code>
                {tokens.map((tok, idx) => (
                  <span key={idx} className={`syn-${tok.type}`}>
                    {tok.value}
                  </span>
                ))}
              </code>
            </pre>

            {example.output && (
              <div className="code-output">
                <span className="code-output-label">Expected output</span>
                <div>{example.output}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="code-explanation">
        <RichText text={example.explanation} />
      </div>
    </div>
  );
}
