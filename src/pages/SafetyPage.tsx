import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';

const SAFETY_METRICS = [
  { value: '2.1M+', label: 'Injury-free site hours', detail: 'Rolling 18-month total' },
  { value: '0.08', label: 'Recordable injury rate (TRIR)', detail: 'Below 0.45 industry benchmark' },
  { value: '100%', label: 'Daily toolbox briefings', detail: 'Logged prior to every shift' },
  { value: '0', label: 'Major environmental breaches', detail: 'FY 2024 – 2026 audited' },
];

const CONTROLS = [
  {
    title: '01. Critical Risk Permit-to-Work',
    body: 'Every deep excavation, confined-space entry, hot-work task, and tandem crane lift requires a dual-signed site engineering permit before crews enter the zone.',
  },
  {
    title: '02. Heavy Plant Separation',
    body: 'Physical jersey barriers, dedicated pedestrian walkways, spotter radios, and rear-radar sensors keep foot crews completely segregated from haulage routes.',
  },
  {
    title: '03. Live Corridor Traffic Control',
    body: 'Phased lane closures and detour designs are modeled with road authorities ahead of mobilization, backed by illuminated signage and trained traffic marshals.',
  },
  {
    title: '04. Environmental Protection',
    body: 'Silt attenuation fences, wash-bay oil separators, dust-suppression bowsers, and topsoil stockpiling preserve surrounding catchments during bulk earthworks.',
  },
];

export function SafetyPage() {
  usePageSeo({
    title: 'Safety & HSE',
    description:
      'Discover how Ironridge Civils maintains 2.1M+ injury-free work hours through ISO 45001 controls, lifting plans, and environmental stewardship.',
  });

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">Health, Safety & Environment</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Zero harm is a non-negotiable engineering specification.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              Every crew member and subcontractor has full stop-work authority when conditions
              change. No schedule target overrides safe execution.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#1C1E21] text-white border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {SAFETY_METRICS.map((item) => (
            <div key={item.label} className="py-7 lg:px-6 first:lg:pl-0 last:lg:pr-0">
              <div className="font-mono text-2xl md:text-3xl font-medium tabular-nums">
                {item.value}
              </div>
              <div className="mt-1 text-sm font-medium text-white/90">{item.label}</div>
              <div className="mt-0.5 text-xs text-white/55">{item.detail}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 overflow-hidden rounded-md bg-[#1C1E21]">
            <SafeImage
              src="/src/assets/images/safety_team_site_1798321938236.jpg"
              alt="Civil engineers inspecting safety and structural plans on site"
              className="w-full h-full min-h-[340px] object-cover object-top"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight text-[#1C1E21]">
              One verifiable standard for permanent and partner crews
            </h2>
            <p className="text-[#5E6670] text-base leading-relaxed">
              Our HSE officers sit inside project delivery teams rather than operating from a
              distant head office. Weekly executive site walks verify scaffold tags, lifting
              gear certificates, excavation shoring, and crew fatigue logs in real time.
            </p>
            <ul className="space-y-3 text-sm text-[#1C1E21]">
              {[
                'Full ISO 45001:2018 and ISO 14001:2015 audited compliance',
                'Mandatory medical fitness and trade certification checks at gate induction',
                'Quarterly emergency rescue and confined-space extraction drills',
                'Transparent incident-learning bulletins shared across all sites',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#F4F5F6] border-t border-[#E5E7EB]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#1C1E21] mb-10">
            Core site control systems
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CONTROLS.map((ctrl) => (
              <div key={ctrl.title} className="bg-white border border-[#E5E7EB] rounded-md p-7">
                <h3 className="text-lg font-bold text-[#1C1E21]">{ctrl.title}</h3>
                <p className="mt-2.5 text-sm text-[#5E6670] leading-relaxed">{ctrl.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link
              to="/quote"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md"
            >
              Request HSE Pre-Qualification Pack
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
