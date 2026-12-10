import { describe, it, expect } from 'vitest';
import { resolveModel, RETIRED_MODELS, MODEL } from '../lib/llm';
import { MODEL_PRICES } from '../lib/cost';

/**
 * Replicate retired google/gemini-3.1-pro on 2026-12-09 and answered 410 Gone
 * to every call — writer, manager and strategist alike, since it was the
 * workhorse. A retired id must never reach Replicate again, whether it comes
 * from the default or from REPLICATE_MODEL in Vercel.
 */
describe('resolveModel', () => {
  it('swaps a retired id for its successor', () => {
    expect(resolveModel('google/gemini-3.1-pro')).toBe('google/gemini-3-pro');
  });

  it('passes every other id through untouched', () => {
    expect(resolveModel('anthropic/claude-opus-4.7')).toBe('anthropic/claude-opus-4.7');
    expect(resolveModel('google/gemini-3-pro')).toBe('google/gemini-3-pro');
  });

  it('never maps to another retired id', () => {
    for (const successor of Object.values(RETIRED_MODELS)) expect(RETIRED_MODELS[successor]).toBeUndefined();
  });

  it('defaults the workhorse to a live, priced model', () => {
    if (!process.env.REPLICATE_MODEL) expect(MODEL).toBe('google/gemini-3-pro');
    expect(Object.keys(RETIRED_MODELS)).not.toContain(MODEL);
    for (const successor of Object.values(RETIRED_MODELS)) expect(MODEL_PRICES[successor]).toBeDefined();
  });
});
