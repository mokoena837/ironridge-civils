import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { publicApi } from '../lib/api.ts';
import { ALLOWED_SECTORS } from '../lib/validation.ts';
import type { ProjectItem } from '../types.ts';

const SECTOR_FILTERS = ['All', ...ALLOWED_SECTORS];

export function ProjectsPage() {
  usePageSeo({
    title: 'Project Portfolio',
    description:
      'Browse completed and active Ironridge Civils projects across roads and bridges, bulk earthworks, water utilities, and commercial builds.',
  });

  const [sector, setSector] = useState('All');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    publicApi
      .projects(sector)
      .then((res) => {
        if (active) setProjects(res.projects);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sector]);

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">Portfolio</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Infrastructure delivered to specification.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              Filter completed and active contracts across our civil engineering sectors.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          {/* Interactive filter segmented bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-10 border-b border-[#E5E7EB]">
            {SECTOR_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSector(item)}
                className={`px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 rounded-md transition-colors ${
                  sector === item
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
                <div key={i} className="h-96 bg-[#F4F5F6] animate-pulse rounded-md" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="py-20 text-center border border-[#E5E7EB] rounded-md bg-[#F4F5F6]">
              <p className="text-[#1C1E21] font-semibold">No projects found in this sector.</p>
              <button
                type="button"
                onClick={() => setSector('All')}
                className="mt-3 text-sm font-semibold text-[#EA580C] hover:underline"
              >
                Show all projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.slug}`}
                  className="group bg-white border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md overflow-hidden flex flex-col transition-colors"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#1C1E21]">
                    <SafeImage
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="text-xs text-[#5E6670] flex items-center gap-2">
                      <span>{project.sector}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.status}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold tracking-tight text-[#1C1E21] group-hover:text-[#EA580C] transition-colors">
                      {project.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#5E6670] leading-relaxed flex-1">
                      {project.summary}
                    </p>
                    <div className="mt-5 pt-4 border-t border-[#E5E7EB] grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="text-[#5E6670]">Location</div>
                        <div className="mt-0.5 text-[#1C1E21] font-medium truncate">
                          {project.location}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[#5E6670]">Value</div>
                        <div className="mt-0.5 font-mono text-[#1C1E21] font-medium tabular-nums">
                          {project.contractValue}
                        </div>
                      </div>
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
