export class HashRouter {
  constructor(routes, { notFound, defaultPath = '/list' } = {}) {
    this.routes = routes.map(({ path, handler }) => ({
      handler,
      pattern: new RegExp(`^${path.replace(/:\w+/g, '([^/]+)')}$`),
    }));
    this.notFound = notFound;
    this.defaultPath = defaultPath;

    window.addEventListener('hashchange', () => this.resolve());
  }

  resolve() {
    const rawHash = window.location.hash.slice(1);
    const path = rawHash || this.defaultPath;

    for (const route of this.routes) {
      const match = path.match(route.pattern);
      if (match) {
        return route.handler(...match.slice(1));
      }
    }

    return this.notFound?.(path);
  }
}
