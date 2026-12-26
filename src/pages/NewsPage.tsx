import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { publicApi } from '../lib/api.ts';
import { ALLOWED_NEWS_CATEGORIES } from '../lib/validation.ts';
import type { NewsArticleItem } from '../types.ts';

const CATEGORIES = ['All', ...ALLOWED_NEWS_CATEGORIES];

export function NewsPage() {
  usePageSeo({
    title: 'News & Updates',
    description:
      'Project milestones, safety achievements, apprenticeship openings, and fleet news from Ironridge Civils.',
  });

  const [category, setCategory] = useState('All');
  const [articles, setArticles] = useState<NewsArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    publicApi
      .news(category)
      .then((res) => {
        if (active) setArticles(res.articles);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load news.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category]);

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">Newsroom</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Progress updates from our sites and teams.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              Verified project milestones, safety notices, fleet investments, and community
              training programs.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-10 border-b border-[#E5E7EB]">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 rounded-md transition-colors ${
                  category === item
                    ? 'bg-[#1C1E21] text-white'
                    : 'text-[#5E6670] hover:text-[#1C1E21] hover:bg-[#F4F5F6]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {error && (
            <div className="p-4 border border-red-200 bg-red-50 text-red-900 text-sm rounded-md mb-8">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-80 bg-[#F4F5F6] animate-pulse rounded-md" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="py-16 text-center bg-[#F4F5F6] border border-[#E5E7EB] rounded-md">
              <p className="text-[#1C1E21] font-medium">No articles published in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  to={`/news/${article.slug}`}
                  className="group bg-white border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md overflow-hidden flex flex-col transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#1C1E21] overflow-hidden">
                    <SafeImage
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="text-xs text-[#5E6670] flex items-center gap-2">
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{article.publishedAt}</span>
                    </div>
                    <h2 className="mt-2.5 text-lg font-bold tracking-tight text-[#1C1E21] group-hover:text-[#EA580C] transition-colors leading-snug">
                      {article.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#5E6670] leading-relaxed flex-1">
                      {article.excerpt}
                    </p>
                    <div className="mt-5 pt-4 border-t border-[#E5E7EB] text-xs flex items-center justify-between text-[#5E6670]">
                      <span>{article.readTime}</span>
                      <span className="font-medium text-[#1C1E21] group-hover:text-[#EA580C]">
                        Read article
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
