import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';
import { publicApi } from '../lib/api.ts';
import type { ServiceItem } from '../types.ts';

export function ServicesPage() {
  usePageSeo({
    title: 'Civil Construction Services',
    description:
      'Explore Ironridge Civils services: roads and bridges, bulk earthworks, water utilities, commercial industrial builds, and structural concrete.',
  });

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .services()
      .then((res) => setServices(res.services))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load services.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">Capabilities</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Self-performed civil engineering services.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              Every discipline below is backed by permanent foremen, in-house quality testing,
              and modern heavy construction plant.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          {error && (
            <div className="p-4 border border-red-200 bg-red-50 text-red-900 text-sm rounded-md mb-8">
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-8">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-64 bg-[#F4F5F6] animate-pulse rounded-md" />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {services.map((service, idx) => (
                <div
                  key={service.id}
                  className="py-12 first:pt-0 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
                >
                  <div className="lg:col-span-5 overflow-hidden rounded-md bg-[#1C1E21]">
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full min-h-[240px] aspect-[4/3] object-cover"
                    />
                  </div>
                  <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#F4F5F6] text-[#1C1E21]">
                        <ServiceIcon name={service.iconName} className="w-4 h-4" />
                      </span>
                      <span className="font-mono text-xs text-[#5E6670] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1C1E21]">
                      {service.title}
                    </h2>
                    <p className="text-[#5E6670] text-base leading-relaxed max-w-2xl">
                      {service.summary}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#1C1E21] pt-1">
                      {service.capabilities.slice(0, 4).map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#EA580C] shrink-0" aria-hidden="true" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-3 flex flex-wrap items-center gap-5">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1C1E21] hover:bg-[#EA580C] rounded-md transition-colors"
                      >
                        View service detail
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/quote?service=${encodeURIComponent(service.title)}`}
                        className="text-sm font-semibold text-[#1C1E21] hover:text-[#EA580C] transition-colors"
                      >
                        Request quote for this scope
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
