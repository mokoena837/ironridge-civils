import type {
  JobItem,
  NewsArticleItem,
  ProjectItem,
  ServiceItem,
} from '../types.ts';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export interface BootstrapResponse {
  services: ServiceItem[];
  featuredProjects: ProjectItem[];
  latestNews: NewsArticleItem[];
  openRolesCount: number;
}

export const publicApi = {
  bootstrap: () => fetchJson<BootstrapResponse>('/api/public/bootstrap'),
  services: () => fetchJson<{ services: ServiceItem[] }>('/api/public/services'),
  serviceDetail: (slug: string) =>
    fetchJson<{ service: ServiceItem; relatedProjects: ProjectItem[] }>(
      `/api/public/services/${encodeURIComponent(slug)}`,
    ),
  projects: (sector?: string, status?: string) => {
    const params = new URLSearchParams();
    if (sector && sector !== 'All') params.set('sector', sector);
    if (status && status !== 'All') params.set('status', status);
    const qs = params.toString();
    return fetchJson<{ projects: ProjectItem[] }>(`/api/public/projects${qs ? `?${qs}` : ''}`);
  },
  projectDetail: (slug: string) =>
    fetchJson<{
      project: ProjectItem;
      service: { id: number; slug: string; title: string } | null;
      relatedProjects: ProjectItem[];
    }>(`/api/public/projects/${encodeURIComponent(slug)}`),
  news: (category?: string) => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return fetchJson<{ articles: NewsArticleItem[] }>(`/api/public/news${qs}`);
  },
  articleDetail: (slug: string) =>
    fetchJson<{ article: NewsArticleItem }>(`/api/public/news/${encodeURIComponent(slug)}`),
  jobs: () => fetchJson<{ jobs: JobItem[] }>('/api/public/jobs'),
};
