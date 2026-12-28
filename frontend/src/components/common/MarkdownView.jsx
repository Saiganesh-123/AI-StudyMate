import React from 'react';

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-ink-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-brand-700 font-mono text-[12.5px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function MarkdownView({ content = '' }) {
  const lines = String(content).split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = (key) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${key}`} className="list-disc pl-5 space-y-1 text-sm leading-relaxed">
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }
    if (line.startsWith('### ')) {
      flushList(index);
      blocks.push(
        <h4 key={index} className="text-sm font-bold text-ink-900 pt-2">
          {renderInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      flushList(index);
      blocks.push(
        <h3 key={index} className="text-base font-bold text-ink-900 pt-2">
          {renderInline(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      flushList(index);
      blocks.push(
        <h2 key={index} className="text-lg font-bold text-ink-900 pt-2">
          {renderInline(line.slice(2))}
        </h2>
      );
    } else if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else if (/^\d+\.\s+/.test(line)) {
      listItems.push(line.replace(/^\d+\.\s+/, ''));
    } else {
      flushList(index);
      blocks.push(
        <p key={index} className="text-sm leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
  });
  flushList('end');

  return <div className="space-y-2 text-ink-700">{blocks}</div>;
}
