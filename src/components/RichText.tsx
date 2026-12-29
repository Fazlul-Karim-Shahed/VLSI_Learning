import React from 'react';

interface RichTextProps {
  text: string;
}

function renderCodeSpans(text: string, keyPrefix: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={`${keyPrefix}-${idx}`} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-${idx}`}>{part}</React.Fragment>;
  });
}

/**
 * Safely renders inline `code` and **bold** spans (including `code` inside **bold**)
 * without raw HTML injection.
 */
export function RichText({ text }: RichTextProps) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx}>
              {renderCodeSpans(part.slice(2, -2), `b-${idx}`)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{renderCodeSpans(part, `t-${idx}`)}</React.Fragment>;
      })}
    </>
  );
}
