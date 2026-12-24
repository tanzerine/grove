import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { trackCorsHeaders } from '@/lib/analytics/cors';
import { OPTIONS } from '@/app/api/track/route';

describe('/api/track CORS', () => {
  it('answers a credentialed preflight with the exact origin, never a wildcard', async () => {
    // sendBeacon is always credentialed, and browsers reject `*` for that.
    const res = await OPTIONS(new Request('https://grove.test/api/track', {
      method: 'OPTIONS', headers: { origin: 'https://www.oveners.com' },
    }));
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-origin')).toBe('https://www.oveners.com');
    expect(res.headers.get('access-control-allow-credentials')).toBe('true');
    expect(res.headers.get('vary')).toBe('Origin');
  });

  it('never pairs a wildcard with credentials', () => {
    const h = trackCorsHeaders(null);
    expect(h['Access-Control-Allow-Origin']).toBe('*');
    expect(h['Access-Control-Allow-Credentials']).toBeUndefined();
  });

  it('keeps the cross-origin beacons preflight-free', () => {
    for (const f of ['public/embed.js', 'lib/mcp/guide.ts']) {
      const blob = readFileSync(f, 'utf8').match(/sendBeacon\([^;]*new Blob\(\[body\], \{ type: '([^']+)'/);
      expect(blob?.[1], f).toBe('text/plain');
    }
  });
});
