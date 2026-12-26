import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { usePageSeo } from '../components/SeoHead.tsx';

const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '27826419032').replace(/\D/g, '');

export function ContactPage() {
  usePageSeo({
    title: 'Contact Us',
    description:
      'Reach Ironridge Civils head office and estimating desk for civil tenders, vendor registration, and general inquiries.',
  });

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [formStartedAt] = useState(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone.trim() || null,
          subject,
          message,
          website,
          formStartedAt,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || 'Please review the highlighted fields.');
        if (body.issues) setFieldErrors(body.issues);
        return;
      }
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Unable to send message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#141619] text-white py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium text-[#FB923C]">Contact</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Speak directly with our civil operations office.
            </h1>
            <p className="text-base md:text-lg text-white/75 leading-relaxed">
              Reach out for general inquiries, vendor registration, press requests, or site
              access coordination.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-[#1C1E21]">Head Office & Plant Yard</h2>
                  <p className="mt-1 text-sm text-[#5E6670] leading-relaxed">
                    42 Foundry Road, Halfway House
                    <br />
                    Midrand, Gauteng 1685, South Africa
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-[#1C1E21]">Phone & WhatsApp (SA)</h2>
                  <p className="mt-1 font-mono text-sm text-[#5E6670] tabular-nums">
                    +27 11 462 8140
                  </p>
                  <p className="font-mono text-xs text-[#5E6670] tabular-nums">
                    WhatsApp: +27 82 641 9032
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-[#1C1E21]">Email</h2>
                  <p className="mt-1 text-sm text-[#5E6670]">tenders@ironridgecivils.co.za</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-[#1C1E21]">Office Hours</h2>
                  <p className="mt-1 text-sm text-[#5E6670]">Monday – Friday, 07:00 – 17:00</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#F4F5F6] border border-[#E5E7EB] rounded-md space-y-3">
              <h3 className="text-sm font-bold text-[#1C1E21]">Need a quick response?</h3>
              <p className="text-xs text-[#5E6670] leading-relaxed">
                Message our operations desk on WhatsApp for urgent site deliveries or tender
                meeting scheduling.
              </p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Hello Ironridge Civils, I would like to speak with the office.',
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1C1E21] hover:bg-[#EA580C] rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Start WhatsApp Chat
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#E5E7EB] rounded-md p-6 md:p-9 bg-white">
              <h2 className="text-2xl font-bold tracking-tight text-[#1C1E21] mb-6">
                Send a message
              </h2>

              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                  <h3 className="text-lg font-bold text-[#1C1E21]">Message sent</h3>
                  <p className="text-sm text-[#5E6670] max-w-md mx-auto">
                    Thank you for contacting Ironridge Civils. Our team will respond within one
                    business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-5 py-2.5 text-sm font-semibold text-[#1C1E21] border border-[#E5E7EB] hover:bg-[#F4F5F6] rounded-md"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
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
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Phone Number (SA)
                      </label>
                      <input
                        type="tel"
                        placeholder="+27 82 419 7731"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.phone[0]}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                      {fieldErrors.subject && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.subject[0]}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1C1E21] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.message[0]}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-md transition-colors"
                  >
                    {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
