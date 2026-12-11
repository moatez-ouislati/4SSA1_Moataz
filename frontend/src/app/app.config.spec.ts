import { describe, it, expect } from 'vitest';
import { appConfig } from './app.config';
import { routes } from './app.routes';

describe('App configuration', () => {
  it('registers the application providers', () => {
    expect(appConfig.providers.length).toBeGreaterThan(0);
  });

  it('redirects the empty path to entreprises', () => {
    expect(routes[0]).toMatchObject({ path: '', redirectTo: 'entreprises' });
  });

  it('declares the four feature routes', () => {
    const paths = routes.map((r) => r.path);
    expect(paths).toEqual(['', 'entreprises', 'equipes', 'projets', 'projets-detailles']);
  });
});
