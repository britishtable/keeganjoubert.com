// The site is static files; this only sends www.keeganjoubert.com to keeganjoubert.com, then serves the files.
interface Env { ASSETS: { fetch(request: Request): Promise<Response> } }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === 'www.keeganjoubert.com') {
      url.hostname = 'keeganjoubert.com';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
