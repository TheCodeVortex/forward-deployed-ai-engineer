import { describe, expect, it } from 'vitest';

import { glossaryTerm, pageFields, quiz } from '~/lib/schemas';

const question = {
  prompt: 'Which header carries the API key?',
  options: ['x-api-key', 'authorization-key'],
  answer: 0,
  explanation: 'The Messages API reads x-api-key.',
};

describe('quiz schema', () => {
  it('accepts a valid quiz', () => {
    expect(quiz.safeParse({ questions: [question] }).success).toBe(true);
  });

  it('rejects an answer index outside the options', () => {
    const result = quiz.safeParse({ questions: [{ ...question, answer: 2 }] });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      '`answer` must be the index of one of the options',
    );
  });

  it('needs at least one question, and 2–6 options each', () => {
    expect(quiz.safeParse({ questions: [] }).success).toBe(false);
    expect(quiz.safeParse({ questions: [{ ...question, options: ['only'] }] }).success).toBe(false);
    const seven = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    expect(quiz.safeParse({ questions: [{ ...question, options: seven }] }).success).toBe(false);
  });
});

describe('page frontmatter fields', () => {
  it('fills in the defaults', () => {
    expect(pageFields.parse({})).toEqual({
      type: 'lesson',
      prerequisites: [],
      tags: [],
      sources: [],
      status: 'stub',
    });
  });

  it('turns lastVerified into a date and checks source URLs', () => {
    const parsed = pageFields.parse({ lastVerified: '2026-12-26' });
    expect(parsed.lastVerified).toEqual(new Date('2026-12-26'));
    const bad = pageFields.safeParse({ sources: [{ label: 'Docs', url: 'not a url' }] });
    expect(bad.success).toBe(false);
  });

  it('limits objectives to 2–5 and levels to the three badges', () => {
    expect(pageFields.safeParse({ objectives: ['one'] }).success).toBe(false);
    expect(pageFields.safeParse({ objectives: ['1', '2', '3', '4', '5', '6'] }).success).toBe(
      false,
    );
    expect(pageFields.safeParse({ level: 'expert' }).success).toBe(false);
    expect(pageFields.safeParse({ estimatedTime: 0 }).success).toBe(false);
  });
});

describe('glossary term schema', () => {
  it('keeps tooltip text short', () => {
    expect(glossaryTerm.safeParse({ term: 'RAG', short: 'x'.repeat(220) }).success).toBe(true);
    expect(glossaryTerm.safeParse({ term: 'RAG', short: 'x'.repeat(221) }).success).toBe(false);
  });
});
