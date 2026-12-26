import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { publicApi } from '../lib/api.ts';
import type { NewsArticleItem } from '../types.ts';

export function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsArticleItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageSeo({
    title: article ? article.title : 'Article',
    description: article?.excerpt ?? 'News update from Ironridge Civils.',
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    publicApi
      .articleDetail(slug)
      .then((res) => setArticle(res.article))
      .catch((err) => setError(err instanceof Error ? err.message : 'Article not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[820px] mx-auto px-5 md:px-8 py-20">
        <div className="h-80 bg-[#F4F5F6] animate-pulse rounded-md" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-[820px] mx-auto px-5 md:px-8 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1E21]">{error || 'Article not found'}</h1>
        <Link to="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-[#EA580C]">
          <ArrowLeft className="w-4 h-4" />
          Back to news
        </Link>
      </div>
    );
  }

  const paragraphs = article.content.split(/\n\n+/).filter(Boolean);

  return (
    <article className="py-12 md:py-20 bg-white">
      <div className="max-w-[820px] mx-auto px-5 md:px-8">
        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-sm text-[#5E6670] hover:text-[#1C1E21] mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          All news & updates
        </Link>

        <div className="text-xs text-[#5E6670] flex items-center gap-2 flex-wrap">
          <span className="font-medium text-[#EA580C]">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{article.publishedAt}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readTime}</span>
        </div>

        <h1 className="mt-3 text-3xl md:text-5xl font-bold tracking-tight text-[#1C1E21] leading-tight">
          {article.title}
        </h1>

        <p className="mt-4 text-sm text-[#5E6670]">By {article.author}</p>

        {article.imageUrl && (
          <div className="mt-8 aspect-[16/9] w-full overflow-hidden rounded-md bg-[#1C1E21]">
            <SafeImage src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="mt-10 space-y-5 text-base md:text-lg text-[#3B4148] leading-relaxed">
          {paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
