import { describe, it, expect } from 'vitest';
import { MAX_REQUEUES, isTransientFailure, nextRequeue } from '@/lib/pipeline/requeue';

describe('requeue', () => {
  it('recognises the provider failures that have cost real articles', () => {
    expect(isTransientFailure('Prediction failed: Prediction interrupted; please retry (code: PA)')).toBe(true);
    expect(isTransientFailure('Replicate timeout after 120s')).toBe(true);
    expect(isTransientFailure('Service is temporarily unavailable (E004)')).toBe(true);
  });

  it('leaves real failures failed', () => {
    for (const m of ['writer returned 12 chars', 'post not found', 'no JSON braces', 'word count 502']) {
      expect(nextRequeue(m, null), m).toBeNull();
    }
  });

  it('stops after the cap so an outage cannot loop forever', () => {
    let v: unknown = null;
    for (let i = 1; i <= MAX_REQUEUES; i++) {
      const n = nextRequeue('Replicate timeout after 120s', v);
      expect(n).toBe(i);
      v = { requeues: n };
    }
    expect(nextRequeue('Replicate timeout after 120s', v)).toBeNull();
  });
});
