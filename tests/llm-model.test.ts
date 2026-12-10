import { describe, it, expect } from 'vitest';
import { resolveModel, RETIRED_MODELS, MODEL, replicateInput } from '../lib/llm';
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

/**
 * Replicate silently drops an input field the model doesn't declare. Every
 * call used to send `system_prompt`, which Gemini doesn't declare, so the
 * workhorse never saw a system prompt — the writer's brief, voice and format
 * rules included (0 of 74 articles opened with their brief's hook).
 */
describe('replicateInput', () => {
  const opts = { system: 'You are the editor.', user: 'Write it.', maxTokens: 320, temperature: 0.6 };

  it("sends Gemini its system prompt as system_instruction", () => {
    const input = replicateInput('google/gemini-3-pro', opts);
    expect(input.system_instruction).toBe('You are the editor.');
    expect(input.prompt).toBe('Write it.');
    expect(input.temperature).toBe(0.6);
    expect(input).not.toHaveProperty('system_prompt');
  });

  it('sends Gemini no output cap: its reasoning counts against it', () => {
    const input = replicateInput('google/gemini-3-pro', opts);
    expect(input).not.toHaveProperty('max_output_tokens');
    expect(input).not.toHaveProperty('max_tokens');
  });

  it('keeps system_prompt and max_tokens for Llama and Anthropic models', () => {
    for (const model of ['meta/meta-llama-3-8b-instruct', 'anthropic/claude-opus-4.7']) {
      const input = replicateInput(model, opts);
      expect(input.system_prompt).toBe('You are the editor.');
      expect(input.max_tokens).toBe(320);
      expect(input).not.toHaveProperty('system_instruction');
    }
  });

  it('defaults the cap where a family takes one', () => {
    expect(replicateInput('meta/x', { ...opts, maxTokens: undefined }).max_tokens).toBe(4000);
  });

  it('omits an empty system prompt rather than sending a blank instruction', () => {
    expect(replicateInput('google/gemini-3-pro', { ...opts, system: '  ' })).not.toHaveProperty('system_instruction');
    expect(replicateInput('meta/x', { ...opts, system: '' })).not.toHaveProperty('system_prompt');
  });
});
