import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';

const LEADERSHIP = [
  {
    name: 'Daniel Mokoena',
    role: 'Managing & Operations Director',
    bio: '22 years leading major highway bridge, interchange, and freight corridor contracts across Southern Africa.',
  },
  {
    name: 'Nadia Patel',
    role: 'Head of Safety, Health & Environment',
    bio: 'Chartered safety engineer overseeing ISO 45001 systems, high-risk lift audits, and environmental management.',
  },
  {
    name: 'Trevor Botha',
    role: 'Commercial & Contracts Director',
    bio: 'Specialist in GCC and FIDIC tender administration, value engineering, and transparent cost reporting.',
  },
  {
    name: 'Thandi Nkosi',
    role: 'People, Training & Fleet Executive',
    bio: 'Leads the annual artisan apprenticeship intake and manages plant readiness across 140+ owned heavy assets.',
  },
];

const CERTIFICATIONS = [
  { code: 'ISO 9001:2015', title: 'Quality Management System', desc: 'Digital QA dossiers, slump/cube tracking, and nuclear density logs on every contract.' },
  { code: 'ISO 45001:2018', title: 'Occupational Health & Safety', desc: 'Independently audited zero-harm controls covering lifting, trenching, and live traffic.' },
  { code: 'ISO 14001:2015', title: 'Environmental Management', desc: 'Sediment containment, dust suppression, and soil-reuse balancing on all bulk earthworks.' },
  { code: 'CIDB 9CE / 8GB', title: 'Civil & General Building Grading', desc: 'Registered with the South African Construction Industry Development Board for unrestricted public and private works.' },
  { code: 'B-BBEE Level 1', title: 'Broad-Based Black Economic Empowerment', desc: 'Reg. No. 2004/018421/07 · VAT 4820219344 · Active South African enterprise and supplier development partner.' },
];

export function AboutPage() {
  usePageSeo({
    title: 'About Us',
    description:
      'Learn about Ironridge Civils, our self-performing engineering teams, owned heavy plant fleet, leadership, and ISO certifications.',
  });

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">About Ironridge Civils</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.08]">
              Disciplined civil engineering rooted in self-performed delivery.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              Founded in 2004, Ironridge Civils executes demanding transport, bulk earthworks,
              water, and industrial construction projects with our own crews, engineers, and
              modern heavy machinery.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
              <h2 className="text-3xl font-bold tracking-tight text-[#1C1E21]">
                Built on predictable schedules and accountable site leadership
              </h2>
              <p className="text-[#5E6670] text-base leading-relaxed">
                Infrastructure delays usually happen when critical trades are fragmented across
                uncoordinated brokers. Ironridge Civils owns the excavators, graders, formwork
                systems, and survey instruments that drive the critical path—allowing our site
                agents to solve ground or traffic constraints within hours instead of weeks.
              </p>
              <p className="text-[#5E6670] text-base leading-relaxed">
                From our central plant yard and head office in Midrand, we serve national road
                authorities, municipal water boards, logistics REITs, and private industrial
                operators with transparent monthly reporting and fixed-standard workmanship.
              </p>
            </div>
            <div className="lg:col-span-6 overflow-hidden rounded-md bg-[#1C1E21]">
              <SafeImage
                src="/src/assets/images/project_earthworks_1798321935613.jpg"
                alt="Ironridge Civils heavy earthmoving fleet grading industrial platform"
                className="w-full h-full min-h-[320px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#F4F5F6] border-y border-[#E5E7EB]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-xl mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-[#1C1E21]">
              Leadership team
            </h2>
            <p className="mt-2.5 text-[#5E6670]">
              Hands-on directors who spend their week walking active jobsites and reviewing
              structural milestones directly with clients.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {LEADERSHIP.map((person) => (
              <div
                key={person.name}
                className="bg-white border border-[#E5E7EB] rounded-md p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#1C1E21]">{person.name}</h3>
                  <p className="mt-1 text-xs font-medium text-[#EA580C]">{person.role}</p>
                  <p className="mt-4 text-sm text-[#5E6670] leading-relaxed">{person.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#1C1E21] mb-10">
            Accreditations & standards
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CERTIFICATIONS.map((item) => (
              <div key={item.code} className="p-6 border border-[#E5E7EB] rounded-md">
                <div className="font-mono text-sm font-medium text-[#EA580C] tabular-nums">
                  {item.code}
                </div>
                <h3 className="mt-1.5 text-lg font-bold text-[#1C1E21]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#5E6670] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 pt-10 border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#5E6670]">
              Looking for vendor registration or pre-qualification dossiers?
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1E21] hover:text-[#EA580C]"
            >
              Contact our commercial desk
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
