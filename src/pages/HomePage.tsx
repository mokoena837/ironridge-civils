import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';
import { publicApi, type BootstrapResponse } from '../lib/api.ts';

const HERO_IMAGE = '/src/assets/images/hero_highway_bridge_1798321935534.jpg';
const SAFETY_IMAGE = '/src/assets/images/safety_team_site_1798321938236.jpg';

const KEY_METRICS = [
  { value: '2.1M', label: 'Injury-free site hours logged', period: 'Rolling 18 months' },
  { value: 'R3.2B', label: 'Civil contracts delivered', period: '2021 – 2026' },
  { value: '96%', label: 'On-time handover rate', period: 'Across 42 builds' },
  { value: '140+', label: 'Owned heavy plant units', period: 'GPS machine-controlled' },
];

export function HomePage() {
  usePageSeo({
    title: 'Ironridge Civils – Civil Engineering & Heavy Construction',
    description:
      'Ironridge Civils delivers arterial roads, concrete bridges, bulk earthworks, municipal water systems, and commercial builds with zero-harm standards.',
  });

  const [data, setData] = useState<BootstrapResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .bootstrap()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load content.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section: Full-bleed bridge photography with measured scrim */}
      <section className="relative bg-[#141619] text-white overflow-hidden">
        <div className="relative min-h-[540px] lg:min-h-[620px] flex items-end">
          <div className="absolute inset-0">
            <SafeImage
              src={HERO_IMAGE}
              alt="Ironridge Civils cantilevered highway viaduct bridge spanning a valley"
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#141619]/92 via-[#141619]/58 to-[#141619]/25"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 max-w-[1240px] w-full mx-auto px-5 md:px-8 pt-24 pb-16 lg:pb-20">
            <div className="max-w-2xl space-y-6">
              <p className="text-sm font-medium text-[#FB923C] tracking-wide">
                Midrand Head Office · ISO 9001 & 45001 Certified Contractor
              </p>
              <h1 className="text-[clamp(2.35rem,4.4vw,3.85rem)] font-bold leading-[1.06] tracking-tight text-white">
                Heavy civil infrastructure built to outlast the schedule.
              </h1>
              <p className="text-base md:text-lg text-white/80 leading-relaxed max-w-xl">
                Ironridge Civils self-performs roads, bridges, bulk earthworks, water utilities,
                and industrial facilities for public authorities and commercial developers.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/quote"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors whitespace-nowrap"
                >
                  Request a Tender Quote
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-white border border-white/25 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
                >
                  View Completed Projects
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column proof strip directly below hero */}
      <section className="bg-[#1C1E21] text-white border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {KEY_METRICS.map((metric) => (
              <div key={metric.label} className="py-7 lg:py-9 lg:px-7 first:lg:pl-0 last:lg:pr-0">
                <div className="font-mono text-2xl md:text-3xl font-medium text-white tabular-nums tracking-tight">
                  {metric.value}
                </div>
                <div className="mt-1.5 text-sm font-medium text-white/90">{metric.label}</div>
                <div className="mt-0.5 text-xs text-white/55">{metric.period}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 pt-8">
          <div className="p-4 border border-red-200 bg-red-50 text-red-900 text-sm rounded-md">
            {error}
          </div>
        </div>
      )}

      {/* Core Capabilities: Asymmetric bento layout */}
      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#1C1E21]">
                Core engineering divisions
              </h2>
              <p className="mt-3 text-[#5E6670] text-base leading-relaxed">
                Direct plant ownership, in-house survey teams, and specialist site agents keep
                complex civil scopes tightly coordinated from ground-break to handover.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1E21] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0"
            >
              Explore all services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {!data ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`h-56 bg-[#F4F5F6] animate-pulse rounded-md ${idx === 0 || idx === 3 ? 'md:col-span-2' : ''}`}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.services.slice(0, 4).map((service, index) => {
                const isWide = index === 0 || index === 3;
                return (
                  <Link
                    key={service.id}
                    to={`/services/${service.slug}`}
                    className={`group flex flex-col justify-between p-7 md:p-8 border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md bg-white transition-colors ${
                      isWide ? 'md:col-span-2' : 'md:col-span-1'
                    }`}
                  >
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#F4F5F6] text-[#1C1E21] group-hover:bg-[#EA580C] group-hover:text-white transition-colors">
                          <ServiceIcon name={service.iconName} className="w-5 h-5" />
                        </span>
                        <span className="font-mono text-xs text-[#5E6670] tabular-nums">
                          0{index + 1}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold tracking-tight text-[#1C1E21]">
                          {service.title}
                        </h3>
                        <p className="mt-2.5 text-sm md:text-[15px] text-[#5E6670] leading-relaxed max-w-xl">
                          {service.summary}
                        </p>
                      </div>
                    </div>
                    <div className="mt-8 pt-4 border-t border-[#E5E7EB] flex items-center justify-between text-sm font-medium text-[#1C1E21]">
                      <span>View capability details</span>
                      <ArrowUpRight className="w-4 h-4 text-[#5E6670] group-hover:text-[#EA580C] transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Featured Projects Grid */}
      <section className="py-20 md:py-24 bg-[#F4F5F6] border-y border-[#E5E7EB]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#1C1E21]">
                Selected project delivery
              </h2>
              <p className="mt-3 text-[#5E6670] text-base leading-relaxed">
                Verified civil engineering outcomes across arterial transport, municipal water
                infrastructure, and industrial precinct preparation.
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1E21] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0"
            >
              Browse full portfolio
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {!data ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="h-96 bg-white animate-pulse rounded-md" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {data.featuredProjects.slice(0, 6).map((project) => (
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
                    <div className="text-xs text-[#5E6670] flex items-center gap-2 flex-wrap">
                      <span>{project.sector}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.status}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold tracking-tight text-[#1C1E21] group-hover:text-[#EA580C] transition-colors">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5E6670] leading-relaxed line-clamp-2 flex-1">
                      {project.summary}
                    </p>
                    <div className="mt-5 pt-4 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                      <span className="text-[#5E6670] truncate pr-3">{project.location}</span>
                      <span className="font-mono font-medium text-[#1C1E21] tabular-nums whitespace-nowrap shrink-0">
                        {project.contractValue}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Safety Split Section */}
      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 overflow-hidden rounded-md bg-[#1C1E21]">
              <SafeImage
                src={SAFETY_IMAGE}
                alt="Ironridge Civils site engineers reviewing structural blueprints on bridge deck"
                className="w-full h-full min-h-[340px] object-cover object-top"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-[#EA580C]">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero-Harm Operations</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#1C1E21]">
                Safety engineered into every shift, lift, and pour.
              </h2>
              <p className="text-[#5E6670] text-base leading-relaxed">
                Before any machine rolls onto a new corridor, our engineers complete full
                hazard modeling, crane exclusion planning, and traffic accommodation sign-offs.
                Every permanent crew member and subcontractor works under one verifiable permit
                system aligned to ISO 45001.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-2 border-t border-[#E5E7EB]">
                <div>
                  <div className="font-mono text-2xl font-medium text-[#1C1E21] tabular-nums">
                    0.08
                  </div>
                  <div className="mt-1 text-xs text-[#5E6670]">
                    Total Recordable Injury Rate (TRIR)
                  </div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-medium text-[#1C1E21] tabular-nums">
                    100%
                  </div>
                  <div className="mt-1 text-xs text-[#5E6670]">
                    Subcontractor safety audit coverage
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/safety"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1E21] hover:text-[#EA580C] transition-colors"
                >
                  Read our HSE framework
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-20 md:py-24 bg-[#F4F5F6] border-t border-[#E5E7EB]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#1C1E21]">
                Latest from the field
              </h2>
              <p className="mt-2 text-[#5E6670] text-base">
                Project milestones, safety achievements, and fleet updates.
              </p>
            </div>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1E21] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0"
            >
              All news & updates
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {(data?.latestNews ?? []).map((article) => (
              <Link
                key={article.id}
                to={`/news/${article.slug}`}
                className="group bg-white border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="text-xs text-[#5E6670] flex items-center gap-2">
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{article.publishedAt}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold tracking-tight text-[#1C1E21] group-hover:text-[#EA580C] transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#5E6670] leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
                <div className="mt-6 text-xs font-medium text-[#1C1E21] flex items-center justify-between pt-4 border-t border-[#E5E7EB]">
                  <span>{article.readTime}</span>
                  <span className="group-hover:text-[#EA580C] transition-colors">Read article</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Conversion Banner */}
      <section className="bg-[#1C1E21] text-white py-16 md:py-20">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Preparing a civil tender or private development?
            </h2>
            <p className="mt-3 text-white/75 text-base leading-relaxed">
              Send your project scope, location, and schedule. Our estimating desk responds with
              preliminary feasibility and next steps within one business day.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/quote"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors whitespace-nowrap"
            >
              Request a Quote
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-white border border-white/25 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
            >
              Contact Estimating
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
