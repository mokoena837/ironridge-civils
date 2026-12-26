import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { usePageSeo } from '../components/SeoHead.tsx';
import { publicApi } from '../lib/api.ts';
import type { JobItem } from '../types.ts';

export function CareersPage() {
  usePageSeo({
    title: 'Careers',
    description:
      'Join Ironridge Civils. Apply for site agent, quantity surveyor, HSE officer, and civil artisan apprenticeship roles.',
  });

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);

  // Application form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [yearsExperience, setYearsExperience] = useState('3–5 years');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [website, setWebsite] = useState('');
  const [formStartedAt, setFormStartedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submittedFor, setSubmittedFor] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .jobs()
      .then((res) => setJobs(res.jobs))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load roles.'))
      .finally(() => setLoading(false));
  }, []);

  const openApplication = (job: JobItem) => {
    setSelectedJob(job);
    setFormError(null);
    setFieldErrors({});
    setSubmittedFor(null);
    setFormStartedAt(Date.now());
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/public/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: selectedJob.id,
          jobTitle: selectedJob.title,
          fullName,
          email,
          phone,
          yearsExperience,
          portfolioUrl: portfolioUrl.trim() || null,
          coverNote,
          website,
          formStartedAt,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(body.error || 'Please check the highlighted fields.');
        if (body.issues) setFieldErrors(body.issues);
        return;
      }
      setSubmittedFor(selectedJob.title);
      setFullName('');
      setEmail('');
      setPhone('');
      setPortfolioUrl('');
      setCoverNote('');
    } catch {
      setFormError('Network error submitting application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">Careers</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Build infrastructure that stays standing for generations.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              We hire permanent engineers, commercial estimators, safety officers, and trade
              apprentices who take pride in orderly, well-built jobsites.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1C1E21] mb-8">
            Open positions
          </h2>

          {error && (
            <div className="p-4 border border-red-200 bg-red-50 text-red-900 text-sm rounded-md mb-8">
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-36 bg-[#F4F5F6] animate-pulse rounded-md" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-12 border border-[#E5E7EB] bg-[#F4F5F6] rounded-md text-center">
              <p className="text-[#1C1E21] font-semibold">No active vacancies right now.</p>
              <p className="mt-1 text-sm text-[#5E6670]">
                Check back soon or send an introduction through our contact page.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md p-6 md:p-7 transition-colors bg-white"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                    <div className="space-y-2.5 max-w-2xl">
                      <div className="text-xs text-[#5E6670] flex items-center gap-2 flex-wrap">
                        <span>{job.department}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.employmentType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.location}</span>
                      </div>
                      <h3 className="text-xl font-bold text-[#1C1E21]">{job.title}</h3>
                      <p className="text-sm text-[#5E6670] leading-relaxed">{job.summary}</p>
                      <div className="pt-1 text-xs text-[#3B4148] flex items-center gap-4 flex-wrap">
                        <span>Experience: {job.experience}</span>
                        {job.salaryRange && (
                          <span className="font-mono tabular-nums">{job.salaryRange}</span>
                        )}
                        {job.closingDate && (
                          <span className="font-mono tabular-nums">Closes: {job.closingDate}</span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openApplication(job)}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors whitespace-nowrap shrink-0 self-start"
                    >
                      Apply Now
                    </button>
                  </div>

                  {job.requirements.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-[#E5E7EB]">
                      <div className="text-xs font-semibold text-[#1C1E21] mb-2">
                        Key requirements
                      </div>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-[#5E6670]">
                        {job.requirements.map((req) => (
                          <li key={req} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-[#EA580C] shrink-0" aria-hidden="true" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Application Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 bg-[#141619]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
        >
          <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-md border border-[#E5E7EB] p-6 md:p-7">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-medium text-[#EA580C]">Position application</p>
                <h2 id="apply-modal-title" className="text-xl font-bold text-[#1C1E21]">
                  {selectedJob.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                aria-label="Close application form"
                className="p-1.5 text-[#5E6670] hover:text-[#1C1E21] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedFor ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                <h3 className="text-lg font-bold text-[#1C1E21]">Application received</h3>
                <p className="text-sm text-[#5E6670]">
                  Thank you for applying for <strong>{submittedFor}</strong>. Our recruitment team
                  will review your details and contact shortlisted candidates.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1C1E21] rounded-md"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="app-website">Website</label>
                  <input
                    id="app-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {formError && (
                  <div className="p-3 border border-red-200 bg-red-50 text-red-900 text-xs rounded-md">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-[#1C1E21] mb-1">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1C1E21] mb-1">
                      Email *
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
                    <label className="block text-sm font-medium text-[#1C1E21] mb-1">
                      Phone (SA) *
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1C1E21] mb-1">
                      Experience Level *
                    </label>
                    <select
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md bg-white focus:outline-none focus:border-[#EA580C]"
                    >
                      <option>Entry level / Apprentice</option>
                      <option>1–3 years</option>
                      <option>3–5 years</option>
                      <option>5–8 years</option>
                      <option>8+ years</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1C1E21] mb-1">
                      CV / LinkedIn Link
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                    />
                    {fieldErrors.portfolioUrl && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.portfolioUrl[0]}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1C1E21] mb-1">
                    Relevant Experience & Cover Note *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Share recent projects, certifications, and your notice period."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                  />
                  {fieldErrors.coverNote && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.coverNote[0]}</p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="px-4 py-2.5 text-sm font-medium text-[#5E6670] hover:text-[#1C1E21]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-md transition-colors"
                  >
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
