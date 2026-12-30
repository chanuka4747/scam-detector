import React from 'react';

// Renders `text` with <mark> around every occurrence of each fragment.
// Built purely from React text nodes (never dangerouslySetInnerHTML), so
// user text is always escaped by React. Overlapping and duplicate
// fragments are merged: intervals are sorted, and any interval that
// overlaps an already-kept one is dropped.
export default function HighlightedText({ text, fragments }) {
  const source = text ?? '';
  const lowerSource = source.toLowerCase();
  const intervals = [];

  for (const fragment of fragments ?? []) {
    const needle = String(fragment ?? '').trim();
    if (!needle) continue;
    const lowerNeedle = needle.toLowerCase();
    let from = 0;
    for (;;) {
      const start = lowerSource.indexOf(lowerNeedle, from);
      if (start === -1) break;
      intervals.push({ start, end: start + needle.length });
      from = start + needle.length;
    }
  }

  // Earliest first; for the same start, the longest fragment wins.
  intervals.sort((a, b) => a.start - b.start || b.end - a.end);

  const kept = [];
  let coveredUntil = -1;
  for (const interval of intervals) {
    if (interval.start < coveredUntil) continue; // overlaps a kept interval
    kept.push(interval);
    coveredUntil = interval.end;
  }

  if (kept.length === 0) {
    return <span className="whitespace-pre-wrap break-words">{source}</span>;
  }

  const nodes = [];
  let cursor = 0;
  kept.forEach((interval, i) => {
    if (interval.start > cursor) {
      nodes.push(
        <React.Fragment key={`plain-${i}`}>
          {source.slice(cursor, interval.start)}
        </React.Fragment>,
      );
    }
    nodes.push(
      <mark
        key={`mark-${i}`}
        className="mark-hit"
      >
        {source.slice(interval.start, interval.end)}
      </mark>,
    );
    cursor = interval.end;
  });
  if (cursor < source.length) {
    nodes.push(
      <React.Fragment key="plain-tail">{source.slice(cursor)}</React.Fragment>,
    );
  }

  return <span className="whitespace-pre-wrap break-words">{nodes}</span>;
}
