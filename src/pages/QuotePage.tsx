import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { usePageSeo } from '../components/SeoHead.tsx';
import { publicApi } from '../lib/api.ts';
import { BUDGET_OPTIONS, TIMELINE_OPTIONS } from '../lib/validation.ts';

export function QuotePage() {
  usePageSeo({
    title: 'Request a Quote',
    description:
      'Submit your civil construction scope, budget range, and timeline to receive an estimating response from Ironridge Civils.',
  });

  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || 'Roads & Bridges';

  const [serviceOptions, setServiceOptions] = useState<string[]>([
    'Roads & Bridges',
    'Bulk Earthworks',
    'Water & Utilities',
    'Commercial & Industrial Builds',
    'Structural Concrete',
    'Traffic & Site Engineering',
  ]);

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState(initialService);
  const [projectLocation, setProjectLocation] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState<string>(BUDGET_OPTIONS[2]);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [details, setDetails] = useState('');
  const [website, setWebsite] = useState('');
  const [formStartedAt] = useState(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .services()
      .then((res) => {
        if (res.services.length > 0) {
          const titles = res.services.map((s) => s.title);
          setServiceOptions(titles);
          if (!titles.includes(serviceType)) {
            setServiceType(titles[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/public/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          company: company.trim() || null,
          email,
          phone,
          serviceType,
          projectLocation,
          estimatedBudget,
          timeline,
          details,
          website,
          formStartedAt,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || 'Please check the highlighted fields.');
        if (body.issues) setFieldErrors(body.issues);
        return;
      }
      setReferenceCode(body.referenceCode || 'SUBMITTED');
    } catch {
      setError('Unable to submit your request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">Estimating & Tenders</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Request a project quote.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              Share your scope, site location, and target dates. Our commercial desk logs every
              submission directly into our estimating queue and replies within one business day.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-[#F4F5F6]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="bg-white border border-[#E5E7EB] rounded-md p-6 md:p-10">
              {referenceCode ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2 className="w-11 h-11 text-[#16A34A] mx-auto" />
                  <h2 className="text-2xl font-bold text-[#1C1E21]">Quote request submitted</h2>
                  <p className="text-sm text-[#5E6670] max-w-md mx-auto">
                    Your inquiry has been logged with our estimating desk. Please quote the
                    reference number below when following up.
                  </p>
                  <div className="inline-block px-5 py-2.5 bg-[#F4F5F6] border border-[#E5E7EB] rounded-md font-mono text-base font-medium text-[#1C1E21] tabular-nums">
                    {referenceCode}
                  </div>
                  <div className="pt-4 flex items-center justify-center gap-4">
                    <Link
                      to="/projects"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1C1E21] rounded-md"
                    >
                      View Projects
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setReferenceCode(null);
                        setFullName('');
                        setCompany('');
                        setEmail('');
                        setPhone('');
                        setProjectLocation('');
                        setDetails('');
                      }}
                      className="text-sm font-semibold text-[#EA580C] hover:underline"
                    >
                      Submit another request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {/* Honeypot field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="quote-website">Website</label>
                    <input
                      id="quote-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {error && (
                    <div className="p-3.5 border border-red-200 bg-red-50 text-red-900 text-sm rounded-md">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName[0]}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Company / Organization
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.email[0]}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Phone Number (SA) *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+27 82 419 7731"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.phone[0]}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Primary Service *
                      </label>
                      <select
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md bg-white focus:outline-none focus:border-[#EA580C]"
                      >
                        {serviceOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Project Location *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="City, corridor, or site address"
                        value={projectLocation}
                        onChange={(e) => setProjectLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                      {fieldErrors.projectLocation && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.projectLocation[0]}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Estimated Budget (ZAR) *
                      </label>
                      <select
                        value={estimatedBudget}
                        onChange={(e) => setEstimatedBudget(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md bg-white focus:outline-none focus:border-[#EA580C]"
                      >
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Target Timeline *
                      </label>
                      <select
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md bg-white focus:outline-none focus:border-[#EA580C]"
                      >
                        {TIMELINE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                      Scope & Tender Details *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Summarize quantities, ground conditions, access constraints, or tender closing dates."
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                    />
                    {fieldErrors.details && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.details[0]}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-7 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-md transition-colors"
                  >
                    {submitting ? 'Submitting Request...' : 'Submit Quote Request'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1C1E21]">
                <ShieldCheck className="w-4 h-4 text-[#EA580C]" />
                <span>What happens next</span>
              </div>
              <ol className="space-y-3 text-sm text-[#5E6670] list-decimal list-inside leading-relaxed">
                <li>Your request receives a tracked estimating reference number.</li>
                <li>A senior quantity surveyor reviews location and scope fit.</li>
                <li>We schedule a site walk or request BoQ / drawing packs.</li>
                <li>You receive a formal tender or budget proposal.</li>
              </ol>
            </div>
            <div className="bg-[#1C1E21] text-white rounded-md p-6 space-y-2">
              <div className="text-xs text-[#FB923C] font-medium">Direct tender desk (SA)</div>
              <div className="font-mono text-base tabular-nums">+27 11 462 8140</div>
              <div className="font-mono text-xs text-white/75 tabular-nums">WhatsApp: +27 82 641 9032</div>
              <div className="text-sm text-white/75">tenders@ironridgecivils.co.za</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
