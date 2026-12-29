import { describe, expect, it } from 'vitest';
import { editImage, GEN_BASE } from './api';

describe('editImage', () => {
  it('sends image_url as plain strings in the request body', async () => {
    const urls: string[] = [];
    const bodies: Record<string, unknown>[] = [];
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      urls.push(String(input));
      bodies.push(JSON.parse(String(init?.body || '{}')) as Record<string, unknown>);
      return new Response(JSON.stringify({ data: [{ b64_json: 'aGVsbG8=' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    const result = await editImage('sk_test_token', {
      prompt: 'Dress the person in the jacket.',
      images: ['data:image/jpeg;base64,AAA', 'data:image/jpeg;base64,BBB'],
      fetchImpl,
    });

    expect(urls[0]).toBe(`${GEN_BASE}/v1/images/edits`);
    expect(bodies[0]?.image).toEqual([
      { image_url: 'data:image/jpeg;base64,AAA' },
      { image_url: 'data:image/jpeg;base64,BBB' },
    ]);
    expect(result.dataUrl).toBe('data:image/png;base64,aGVsbG8=');
  });

  it('accepts a single image and sends it as a one-item list', async () => {
    const bodies: Record<string, unknown>[] = [];
    const fetchImpl = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body || '{}')) as Record<string, unknown>);
      return new Response(JSON.stringify({ data: [{ url: 'https://example.test/out.png' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    const result = await editImage('sk_test_token', {
      prompt: 'Try on.',
      images: 'https://example.test/in.png',
      fetchImpl,
    });

    expect(bodies[0]?.image).toEqual([{ image_url: 'https://example.test/in.png' }]);
    expect(result.dataUrl).toBe('https://example.test/out.png');
  });
});
