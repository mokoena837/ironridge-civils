import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { publicApi } from '../lib/api.ts';
import type { ProjectItem, ServiceItem } from '../types.ts';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<ServiceItem | null>(null);
  const [relatedProjects, setRelatedProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageSeo({
    title: service ? service.title : 'Service Detail',
    description: service?.summary ?? 'Detailed civil engineering service capability at Ironridge Civils.',
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    publicApi
      .serviceDetail(slug)
      .then((res) => {
        setService(res.service);
        setRelatedProjects(res.relatedProjects);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Service not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-20">
        <div className="h-80 bg-[#F4F5F6] animate-pulse rounded-md" />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1E21]">{error || 'Service not found'}</h1>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#EA580C]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to services
        </Link>
      </div>
    );
  }

  return (
    <div>
      <section className="bg-[#141619] text-white py-14 md:py-20">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All services
          </Link>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{service.title}</h1>
              <p className="text-base md:text-lg text-white/80 leading-relaxed">
                {service.summary}
              </p>
              <div className="pt-2">
                <Link
                  to={`/quote?service=${encodeURIComponent(service.title)}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors"
                >
                  Request a quote for {service.title}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 overflow-hidden rounded-md bg-[#1C1E21]">
              <SafeImage
                src={service.imageUrl}
                alt={service.title}
                className="w-full h-full min-h-[280px] aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#1C1E21]">
              Technical delivery approach
            </h2>
            <p className="text-[#5E6670] text-base leading-relaxed whitespace-pre-line">
              {service.description}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="bg-[#F4F5F6] border border-[#E5E7EB] rounded-md p-7">
              <h3 className="text-lg font-bold text-[#1C1E21] mb-4">Included capabilities</h3>
              <ul className="space-y-3 text-sm text-[#1C1E21]">
                {service.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="py-16 bg-[#F4F5F6] border-t border-[#E5E7EB]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1C1E21] mb-8">
              Related projects
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {relatedProjects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.slug}`}
                  className="group bg-white border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md overflow-hidden flex flex-col transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#1C1E21] overflow-hidden">
                    <SafeImage
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <div className="text-xs text-[#5E6670]">
                      {project.location} · {project.status}
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-[#1C1E21] group-hover:text-[#EA580C] transition-colors">
                      {project.title}
                    </h3>
                    <div className="mt-3 font-mono text-xs text-[#1C1E21] tabular-nums">
                      {project.contractValue}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
