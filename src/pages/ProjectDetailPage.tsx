import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { publicApi } from '../lib/api.ts';
import type { ProjectItem } from '../types.ts';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [service, setService] = useState<{ id: number; slug: string; title: string } | null>(null);
  const [related, setRelated] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageSeo({
    title: project ? project.title : 'Project Detail',
    description: project?.summary ?? 'Case study of civil engineering delivery by Ironridge Civils.',
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    publicApi
      .projectDetail(slug)
      .then((res) => {
        setProject(res.project);
        setService(res.service);
        setRelated(res.relatedProjects);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Project not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-20">
        <div className="h-96 bg-[#F4F5F6] animate-pulse rounded-md" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1E21]">{error || 'Project not found'}</h1>
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-[#EA580C]">
          <ArrowLeft className="w-4 h-4" />
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div>
      <section className="bg-[#141619] text-white py-14 md:py-20">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All projects
          </Link>
          <div className="max-w-3xl space-y-4">
            <div className="text-sm text-[#FB923C] flex items-center gap-2 flex-wrap">
              <span>{project.sector}</span>
              <span aria-hidden="true">·</span>
              <span>{project.status}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{project.title}</h1>
            <p className="text-base md:text-lg text-white/80 leading-relaxed">{project.summary}</p>
          </div>

          <div className="mt-10 aspect-[16/9] max-h-[540px] w-full overflow-hidden rounded-md bg-[#1C1E21]">
            <SafeImage
              src={project.imageUrl}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Metadata strip */}
      <section className="bg-[#F4F5F6] border-b border-[#E5E7EB]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB]">
          <div className="py-6 lg:pr-6">
            <div className="text-xs text-[#5E6670]">Client</div>
            <div className="mt-1 text-sm font-semibold text-[#1C1E21]">{project.client}</div>
          </div>
          <div className="py-6 lg:px-6">
            <div className="text-xs text-[#5E6670]">Location</div>
            <div className="mt-1 text-sm font-semibold text-[#1C1E21]">{project.location}</div>
          </div>
          <div className="py-6 lg:px-6">
            <div className="text-xs text-[#5E6670]">Contract Value</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#1C1E21] tabular-nums">
              {project.contractValue}
            </div>
          </div>
          <div className="py-6 lg:pl-6">
            <div className="text-xs text-[#5E6670]">Completion</div>
            <div className="mt-1 text-sm font-semibold text-[#1C1E21]">{project.completionDate}</div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#1C1E21]">Project scope</h2>
              <p className="mt-3 text-[#5E6670] text-base leading-relaxed whitespace-pre-line">
                {project.scope}
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#1C1E21]">Delivery outcome</h2>
              <p className="mt-3 text-[#5E6670] text-base leading-relaxed whitespace-pre-line">
                {project.outcome}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#F4F5F6] border border-[#E5E7EB] rounded-md p-7">
              <h3 className="text-lg font-bold text-[#1C1E21] mb-4">Key delivery metrics</h3>
              <ul className="space-y-3 text-sm text-[#1C1E21]">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {service && (
              <div className="border border-[#E5E7EB] rounded-md p-6 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-[#5E6670]">Primary division</div>
                  <div className="mt-0.5 font-semibold text-[#1C1E21]">{service.title}</div>
                </div>
                <Link
                  to={`/services/${service.slug}`}
                  className="text-sm font-semibold text-[#EA580C] hover:underline whitespace-nowrap"
                >
                  View service
                </Link>
              </div>
            )}

            <Link
              to={`/quote?service=${encodeURIComponent(service?.title ?? project.sector)}`}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors"
            >
              Discuss a similar project
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-16 bg-[#F4F5F6] border-t border-[#E5E7EB]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-[#1C1E21] mb-8">
              More in {project.sector}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/projects/${item.slug}`}
                  className="group bg-white border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md overflow-hidden transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#1C1E21] overflow-hidden">
                    <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[#5E6670]">{item.location}</div>
                    <h3 className="mt-1 font-bold text-[#1C1E21] group-hover:text-[#EA580C]">
                      {item.title}
                    </h3>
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
