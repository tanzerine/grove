import { describe, it, expect } from 'vitest';
import { deriveMetaDescription, capTitle, repairMetaDescription } from '../lib/meta';

describe('deriveMetaDescription', () => {
  it('keeps a usable model description, stripping markdown', () => {
    const m = 'A clear, specific summary of the article that is comfortably over fifty characters long.';
    expect(deriveMetaDescription({ modelMeta: `**${m}**` })).toBe(m);
  });

  it('caps an over-long description at 160 chars without cutting mid-word', () => {
    const long = 'word '.repeat(60).trim(); // ~300 chars
    const out = deriveMetaDescription({ modelMeta: long });
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith('…')).toBe(true);
    expect(out).not.toMatch(/\bwor…$/); // didn't slice through a word
  });

  it('falls back to the first Key Takeaway when the model meta is missing', () => {
    const body = [
      '# Title', 'Hook.', '',
      '**Key takeaways**',
      '- Paper filters trap oils, so the cup tastes noticeably cleaner than metal.',
      '- Grind size matters more than bean origin for most home setups.',
      '', '## Section', 'Body.',
    ].join('\n');
    expect(deriveMetaDescription({ modelMeta: '', body }))
      .toBe('Paper filters trap oils, so the cup tastes noticeably cleaner than metal.');
  });

  it('falls back to the promise when there is no takeaway', () => {
    expect(deriveMetaDescription({ modelMeta: 'too short', body: '# T\n\nProse.', promise: 'Learn exactly how to dial in espresso at home in one afternoon.' }))
      .toBe('Learn exactly how to dial in espresso at home in one afternoon.');
  });
});

describe('capTitle', () => {
  it('returns short titles verbatim', () => {
    expect(capTitle('How to Make a 3D Logo in Illustrator')).toBe('How to Make a 3D Logo in Illustrator');
  });

  it('never cuts mid-word', () => {
    const long = 'word '.repeat(40).trim(); // 199 chars
    const out = capTitle(long, 140);
    expect(out.length).toBeLessThanOrEqual(141);
    expect(out.endsWith('word…')).toBe(true);
  });

  it('collapses whitespace', () => {
    expect(capTitle('  A   spaced\ttitle ')).toBe('A spaced title');
  });
});

const BODY = [
  '# Title', 'Hook.', '',
  '**Key takeaways**',
  '- Answer engines quote pages that state the answer in the first two sentences of a section.',
  '', '## Section', 'Body.',
].join('\n');

describe('deriveMetaDescription — whole sentences over mid-clause cuts', () => {
  it('ends on the last full sentence that fits instead of an ellipsis', () => {
    const m = 'Grove researches the live results page before writing a word, so every draft answers what searchers want. ' +
      'Then it scores the draft and publishes it to your domain automatically, on a schedule you set.';
    const out = deriveMetaDescription({ modelMeta: m });
    expect(out).toBe('Grove researches the live results page before writing a word, so every draft answers what searchers want.');
  });

  it('prefers a whole Key Takeaway to cutting a single long sentence', () => {
    const m = 'A transparent, feature-by-feature breakdown of the top AI SEO platforms, helping you decide whether you need a hands-on AI writing assistant or a fully autonomous agent';
    expect(deriveMetaDescription({ modelMeta: m, body: BODY }))
      .toBe('Answer engines quote pages that state the answer in the first two sentences of a section.');
  });

  it('does not use a sentence too short to stand alone', () => {
    const m = 'Short one. ' + 'then a very long clause that keeps going '.repeat(6);
    expect(deriveMetaDescription({ modelMeta: m }).endsWith('…')).toBe(true);
  });
});

describe('repairMetaDescription', () => {
  it('leaves an untruncated description alone', () => {
    expect(repairMetaDescription('A complete description.', BODY)).toBe('A complete description.');
  });

  it('replaces a mid-clause truncation with a fitting takeaway', () => {
    const stored = 'You will learn the exact content structure required to become a primary source for LLMs, why traditional SEO fluff gets ignored by AI, and how to automate the…';
    expect(repairMetaDescription(stored, BODY))
      .toBe('Answer engines quote pages that state the answer in the first two sentences of a section.');
  });

  it('keeps the whole sentences of a truncated description when they say enough', () => {
    const stored = 'Most engineering blogs stall because nobody owns publishing, and the backlog grows every sprint. Here is the fix that does not need a…';
    expect(repairMetaDescription(stored, BODY))
      .toBe('Most engineering blogs stall because nobody owns publishing, and the backlog grows every sprint.');
  });

  it('leaves it as-is when there is nothing better', () => {
    const stored = 'An unfixable truncated line with no sentence and no body to…';
    expect(repairMetaDescription(stored, '')).toBe(stored);
  });
});
