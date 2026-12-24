import { describe, it, expect } from 'vitest';
import { normalizeHost } from '@/lib/verify-domain';

describe('normalizeHost', () => {
  it('takes the hostname out of whatever was pasted', () => {
    for (const s of [
      'acme.com', ' acme.com ', 'https://acme.com/', 'https://acme.com/blog', 'acme.com/?ref=x',
      'HTTPS://Acme.com', ' https://acme.com ', 'acme.com:443', 'acme.com.', 'http://acme.com#top', 'me@acme.com',
    ]) expect(normalizeHost(s), s).toBe('acme.com');
  });

  it('keeps subdomains, www included', () => {
    expect(normalizeHost('https://www.acme.com/x')).toBe('www.acme.com');
    expect(normalizeHost('blog.acme.co.uk')).toBe('blog.acme.co.uk');
  });
});
