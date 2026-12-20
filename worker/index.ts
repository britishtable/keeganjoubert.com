// The site is static files; this only sends www.keeganjoubert.com to keeganjoubert.com and the case study's old
// address (KaapSpoor became Spoorsny) to its new one, then serves the files.
interface Env { ASSETS: { fetch(request: Request): Promise<Response> } }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === 'www.keeganjoubert.com') {
      url.hostname = 'keeganjoubert.com';
      return Response.redirect(url.toString(), 301);
    }
    if (/^\/work\/kaapspoor(\.html|\/)?$/.test(url.pathname)) {
      url.pathname = '/work/spoorsny';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
