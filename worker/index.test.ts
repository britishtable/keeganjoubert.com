import { describe, expect, test } from 'vitest';
import worker from './index';

const assets = { fetch: async (r: Request) => new Response(`asset ${new URL(r.url).pathname}`) };
const run = (url: string) => worker.fetch(new Request(url), { ASSETS: assets });

describe('worker', () => {
  test('sends www to the main address, keeping the path and query', async () => {
    const res = await run('https://www.keeganjoubert.com/work/kaapspoor?x=1');
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://keeganjoubert.com/work/kaapspoor?x=1');
  });
  test('serves the site itself from the static files', async () => {
    const res = await run('https://keeganjoubert.com/about');
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset /about');
  });
});
